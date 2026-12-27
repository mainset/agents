import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { run } from '../sync.mjs';

const ROOT = join(import.meta.dirname, '..');

let folder;
let source;
let output;

const write = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};
const read = (...path) => readFileSync(join(folder, ...path), 'utf8');
const sync = (...args) => {
  output = '';
  return run(args, { source, log: (line) => (output += `${line}\n`) });
};
const repository = (name, agents) => {
  write(join(folder, name, 'AGENTS.md'), agents);
  return join(folder, name);
};

const OPEN_TESTS = '<!-- agents:tests, change it in mainset/agents -->';
const FILLED = `# Ours

${OPEN_TESTS}

1. Test first.

<!-- /agents:tests -->

- Our own rule
`;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'agents-'));
  source = join(folder, 'source');
  write(join(source, 'rules/tests.md'), '1. Test first.\n');
  write(join(source, 'rules/who.md'), 'Us.\n');
  write(join(source, 'skills/start/SKILL.md'), 'Start.\n');
  write(join(source, 'skills/start/examples/one.md'), 'One.\n');
});
afterEach(() => rmSync(folder, { recursive: true }));

describe('the rules', () => {
  it('are filled in every repository given', () => {
    const old = FILLED.replace('first', 'later');
    const [app, site] = [repository('app', old), repository('site', old)];

    assert.equal(sync(app, site), 0);
    assert.equal(read('app/AGENTS.md'), FILLED);
    assert.equal(read('site/AGENTS.md'), FILLED);
    assert.equal(read('site/.claude/skills/start/SKILL.md'), 'Start.\n');
  });

  it('are only the Markdown files', () => {
    write(join(source, 'rules/.DS_Store'), 'Finder');
    const app = repository('app', FILLED);

    sync(app);
    assert.match(output, /has no block for: who\n/);
  });

  it('fills a marked block, and leaves what is around it', () => {
    const app = repository(
      'app',
      `# Ours\n\n${OPEN_TESTS}\n<!-- /agents:tests -->\n\n- Our own rule\n`,
    );

    assert.equal(sync(app), 0);
    assert.equal(read('app/AGENTS.md'), FILLED);
  });

  it('replaces the text of last time, a change made by hand too', () => {
    const app = repository(
      'app',
      FILLED.replace('1. Test first.', '1. Test later.\n2. Or never.'),
    );

    sync(app);
    assert.equal(read('app/AGENTS.md'), FILLED);
  });

  it('leaves a repository its own version of a section that has no markers', () => {
    const own = '# Ours\n\n## Tests\n\nOur own way.\n';
    const app = repository('app', own);

    sync(app);
    assert.equal(read('app/AGENTS.md'), own);
    assert.match(output, /has no block for: tests, who/);
  });

  it('names no missing block when a repository uses every rule', () => {
    const app = repository(
      'app',
      `${OPEN_TESTS}\n<!-- /agents:tests -->\n\n<!-- agents:who -->\n<!-- /agents:who -->\n`,
    );

    sync(app);
    assert.doesNotMatch(output, /has no block/);
    assert.match(
      read('app/AGENTS.md'),
      /<!-- agents:who, change it in mainset\/agents -->\n\nUs\.\n\n<!-- \/agents:who -->/,
    );
  });
});

describe('the skills', () => {
  it('keep a file that is not text as it is', () => {
    const picture = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0xff, 0x00, 0xfe]);
    writeFileSync(join(source, 'skills/start/picture.png'), picture);
    const app = repository('app', FILLED);

    sync(app);
    assert.deepEqual(
      readFileSync(join(app, '.claude/skills/start/picture.png')),
      picture,
    );
    assert.equal(sync('--check', app), 0);
  });

  it('come without the hidden files of the computer', () => {
    write(join(source, 'skills/.DS_Store'), 'Finder');
    write(join(source, 'skills/start/.DS_Store'), 'Finder');
    const app = repository('app', FILLED);

    sync(app);
    assert.deepEqual(
      readdirSync(join(app, '.claude/skills'), { recursive: true }).filter(
        (file) => file.includes('.DS'),
      ),
      [],
    );
  });

  it('name a file that the shared skill no longer has, and leave it to a person', () => {
    const app = repository('app', FILLED);
    sync(app);
    write(join(app, '.claude/skills/start/old.md'), 'Old.\n');

    assert.equal(sync(app), 0);
    assert.match(
      output,
      /not shared any more, remove it by hand: .*start\/old\.md/,
    );
    assert.doesNotMatch(output, /up to date/);
    assert.equal(read('app/.claude/skills/start/old.md'), 'Old.\n');
    assert.equal(sync('--check', app), 1);
  });

  it('are copied with all of their files', () => {
    const app = repository('app', FILLED);

    sync(app);
    assert.equal(read('app/.claude/skills/start/SKILL.md'), 'Start.\n');
    assert.equal(read('app/.claude/skills/start/examples/one.md'), 'One.\n');
  });

  it('are brought up to date, and a skill of the repository itself stays', () => {
    const app = repository('app', FILLED);
    write(join(app, '.claude/skills/start/SKILL.md'), 'Old.\n');
    write(join(app, '.claude/skills/own/SKILL.md'), 'Own.\n');

    sync(app);
    assert.equal(read('app/.claude/skills/start/SKILL.md'), 'Start.\n');
    assert.equal(read('app/.claude/skills/own/SKILL.md'), 'Own.\n');
    assert.doesNotMatch(output, /own/);
    assert.equal(sync('--check', app), 0);
  });
});

describe('a second run', () => {
  it('changes nothing', () => {
    const app = repository('app', FILLED);

    sync(app);
    assert.equal(sync(app), 0);
    assert.match(output, /Everything is up to date/);
    assert.equal(read('app/AGENTS.md'), FILLED);
  });
});

describe('--check', () => {
  it('names what differs, fails, and writes nothing', () => {
    const old = FILLED.replace('first', 'later');
    const app = repository('app', old);

    assert.equal(sync('--check', app), 1);
    assert.match(output, /differs: .*app\/AGENTS\.md/);
    assert.match(output, /differs: .*SKILL\.md/);
    assert.equal(read('app/AGENTS.md'), old);
    assert.equal(existsSync(join(app, '.claude')), false);
  });

  it('passes when nothing differs', () => {
    const app = repository('app', FILLED);

    sync(app);
    assert.equal(sync(app, '--check'), 0);
  });
});

describe('a mistake', () => {
  const mistakes = {
    'a rule that does not exist': [
      '<!-- agents:nothing -->\n<!-- /agents:nothing -->\n',
      /no rule "nothing"/,
    ],
    'a block that is not closed': [
      `${OPEN_TESTS}\n\nOur own text\n`,
      /"tests" is not closed/,
    ],
    'a block that is not closed before the next one': [
      `${OPEN_TESTS}\n\n<!-- agents:who -->\n<!-- /agents:who -->\n`,
      /"tests" is not closed/,
    ],
    'a block that is closed by the end of another one': [
      `${OPEN_TESTS}\n\n<!-- /agents:who -->\n`,
      /"who" is closed, but was not opened/,
    ],
    'a marker with a mistake in it': [
      '<!-- agents:Tests -->\n<!-- /agents:Tests -->\n',
      /is not a marker: <!-- agents:Tests -->/,
    ],
    'an end with a mistake in it': [
      `${OPEN_TESTS}\n<!-- /agents:tests, the end -->\n`,
      /is not a marker/,
    ],
    'a marker in a file with Windows line ends': [
      `${OPEN_TESTS}\r\n<!-- /agents:tests -->\r\n`,
      /is not a marker/,
    ],
    'an end without a start': [
      'Text\n\n<!-- /agents:tests -->\n',
      /"tests" is closed, but was not opened/,
    ],
  };

  for (const [name, [agents, message]] of Object.entries(mistakes)) {
    it(`refuses ${name}, and writes nothing in any repository`, () => {
      const old = FILLED.replace('first', 'later');
      const good = repository('good', old);
      const bad = repository('bad', agents);

      assert.equal(sync(good, bad), 2);
      assert.match(output, message);
      assert.match(output, /bad\/AGENTS\.md/);
      assert.equal(read('good/AGENTS.md'), old);
      assert.equal(read('bad/AGENTS.md'), agents);
      assert.equal(existsSync(join(good, '.claude')), false);
    });
  }

  it('refuses a folder without an AGENTS.md', () => {
    mkdirSync(join(folder, 'empty'));

    assert.equal(sync(join(folder, 'empty')), 2);
    assert.match(output, /empty\/AGENTS\.md/);
    assert.deepEqual(readdirSync(join(folder, 'empty')), []);
  });

  it('shows how it is used without a folder, or with an option it does not know', () => {
    const app = repository('app', 'Text\n');

    assert.equal(sync(), 2);
    assert.match(output, /node sync\.mjs/);
    assert.equal(sync('--chek', app), 2);
    assert.equal(read('app/AGENTS.md'), 'Text\n');
    assert.equal(existsSync(join(app, '.claude')), false);
  });
});

describe('this repository', () => {
  it('follows its own rules: started as a program, the check passes', () => {
    const { status, stdout } = spawnSync(
      process.execPath,
      [join(ROOT, 'sync.mjs'), '--check', ROOT],
      { encoding: 'utf8' },
    );

    assert.equal(status, 0, stdout);
    assert.doesNotMatch(stdout, /has no block/);
  });

  it('has only links in the rules that lead to a file every repository has', () => {
    for (const rule of readdirSync(join(ROOT, 'rules'))) {
      const text = readFileSync(join(ROOT, 'rules', rule), 'utf8');
      for (const [, link] of text.matchAll(/\]\((?!https:)([^)]+)\)/g)) {
        assert.match(link, /^\.claude\/skills\//, `${rule}: ${link}`);
        assert.ok(existsSync(join(ROOT, link)), `${rule}: ${link}`);
      }
    }
  });

  it('names only skills that are there, in the rules and in the skills', () => {
    const texts = ['rules', 'skills'].flatMap((name) =>
      readdirSync(join(ROOT, name), { recursive: true })
        .filter((file) => file.endsWith('.md'))
        .map((file) => join(name, file)),
    );
    const named = texts.flatMap((file) =>
      [
        ...readFileSync(join(ROOT, file), 'utf8').matchAll(
          /\.claude\/skills\/[\w./-]+\.md/g,
        ),
      ].map(([path]) => ({ file, path })),
    );

    assert.ok(named.length > 0);
    for (const { file, path } of named)
      assert.ok(existsSync(join(ROOT, path)), `${file}: ${path}`);
  });
});
