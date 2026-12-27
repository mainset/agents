// Puts the shared rules and skills into our repositories, see README.md.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';

const USAGE = `node sync.mjs [--check] <repository's folder> ...

Fills the blocks between "agents:" markers in the repository's AGENTS.md, and copies the skills.
--check   write nothing, list what differs, and fail if something does`;

// `<!-- agents:contributing, change it in mainset/agents -->` … `<!-- /agents:contributing -->`
const START = /^<!-- agents:([a-z-]+)\b.*-->$/;
const END = /^<!-- \/agents:([a-z-]+) -->$/;
// A line that was meant as one of them. If it isn't, its block would stay old without a word
const LIKE_A_MARKER = /^\s*<!--\s*\/?agents:/i;

/** Every file below the folder, without the hidden ones: `.DS_Store` isn't a part of a skill */
function listFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => join(entry.parentPath, entry.name));
}

function readShared(source) {
  const rules = new Map(
    readdirSync(join(source, 'rules'))
      .filter((file) => file.endsWith('.md'))
      .map((file) => [
        basename(file, '.md'),
        readFileSync(join(source, 'rules', file), 'utf8').trim(),
      ]),
  );
  const skills = listFiles(join(source, 'skills')).map((path) => ({
    path: relative(source, path),
    content: readFileSync(path),
  }));
  const skillFolders = readdirSync(join(source, 'skills'), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join('skills', entry.name));

  return { rules, skills, skillFolders };
}

function fillBlocks(text, rules) {
  const lines = [];
  const used = new Set();
  let open;

  for (const line of text.split('\n')) {
    const start = START.exec(line)?.[1];
    const end = END.exec(line)?.[1];

    if (start) {
      if (open) throw new Error(`the block "${open}" is not closed`);
      if (!rules.has(start)) throw new Error(`there is no rule "${start}"`);
      open = start;
      used.add(start);
      lines.push(
        `<!-- agents:${start}, change it in mainset/agents -->`,
        '',
        rules.get(start),
        '',
        `<!-- /agents:${start} -->`,
      );
    } else if (end) {
      if (end !== open)
        throw new Error(`the block "${end}" is closed, but was not opened`);
      open = undefined;
    } else if (LIKE_A_MARKER.test(line)) {
      throw new Error(
        `this is not a marker: ${line.trim()} (look at the name, the spaces and the line's end)`,
      );
    } else if (!open) {
      lines.push(line);
    }
  }
  if (open) throw new Error(`the block "${open}" is not closed`);

  return {
    text: lines.join('\n'),
    missing: [...rules.keys()].filter((rule) => !used.has(rule)),
  };
}

function planRepository(folder, { rules, skills, skillFolders }) {
  const agentsPath = join(folder, 'AGENTS.md');
  let filled;
  try {
    filled = fillBlocks(readFileSync(agentsPath, 'utf8'), rules);
  } catch (error) {
    throw new Error(`${agentsPath}: ${error.message}`, { cause: error });
  }

  const files = [
    { path: agentsPath, content: Buffer.from(filled.text) },
    ...skills.map(({ path, content }) => ({
      path: join(folder, '.claude', path),
      content,
    })),
  ];
  const shared = new Set(files.map(({ path }) => path));

  return {
    agentsPath,
    missing: filled.missing,
    changes: files.filter(
      ({ path, content }) =>
        !existsSync(path) || !readFileSync(path).equals(content),
    ),
    leftovers: skillFolders
      .map((skill) => join(folder, '.claude', skill))
      .filter((skill) => existsSync(skill))
      .flatMap(listFiles)
      .filter((path) => !shared.has(path)),
  };
}

/** Returns the exit code: 0, 1 when `--check` found a difference, 2 for a mistake */
export function run(
  args,
  { source = import.meta.dirname, log = console.log } = {},
) {
  const check = args.includes('--check');
  const folders = args.filter((arg) => arg !== '--check');
  if (
    folders.length === 0 ||
    folders.some((folder) => folder.startsWith('-'))
  ) {
    log(USAGE);
    return 2;
  }

  // NOTE: every repository is planned before the first one is written, so a mistake in one
  // doesn't leave the others half done
  let plans;
  try {
    const shared = readShared(source);
    plans = folders.map((folder) => planRepository(folder, shared));
  } catch (error) {
    log(`${error.message}\nNothing was written.`);
    return 2;
  }

  for (const { agentsPath, missing } of plans) {
    if (missing.length > 0)
      log(`${agentsPath} has no block for: ${missing.join(', ')}`);
  }

  const changes = plans.flatMap((plan) => plan.changes);
  for (const { path, content } of changes) {
    if (!check) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content);
    }
    log(`${check ? 'differs' : 'written'}: ${path}`);
  }

  // NOTE: never deleted here: somebody may have put the file there on purpose
  const leftovers = plans.flatMap((plan) => plan.leftovers);
  for (const path of leftovers)
    log(`not shared any more, remove it by hand: ${path}`);

  const upToDate = changes.length === 0 && leftovers.length === 0;
  if (upToDate) log('Everything is up to date.');

  return check && !upToDate ? 1 : 0;
}

// NOTE: an older Node.js has no `import.meta.main`. With `undefined` the script has to run too:
// otherwise it does nothing there and looks as if it had worked
if (import.meta.main !== false) process.exitCode = run(process.argv.slice(2));
