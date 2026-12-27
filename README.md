# agents

The rules and skills that AI agents, and people, follow in [mainset](https://mainset.io)'s repositories. Each repository keeps a copy, so it is complete on its own: for every tool that reads `AGENTS.md`, for whoever clones only that one, and in the cloud.

| Rule                                        | What it is about                                                     |
| ------------------------------------------- | -------------------------------------------------------------------- |
| [who-we-are](rules/who-we-are.md)           | What mainset makes, and what good code is to us                      |
| [working-with-us](rules/working-with-us.md) | A critical partner: starts from the user, questions the request      |
| [writing-code](rules/writing-code.md)       | What good code is, while writing it and in its review                |
| [tests-first](rules/tests-first.md)         | Plan, scenarios, tests, code. How much of a changed file is covered  |
| [plans-and-docs](rules/plans-and-docs.md)   | Where a feature's plan and the docs are, and how long they stay      |
| [contributing](rules/contributing.md)       | Branches, worktrees, commits, one pull request for a chat, the merge |

| Skill                                                 | What it does                                                                |
| ----------------------------------------------------- | --------------------------------------------------------------------------- |
| [/ms-start-feature](skills/ms-start-feature/SKILL.md) | Takes a rough request apart, questions it, writes the plan, builds it       |
| [/ms-review-code](skills/ms-review-code/SKILL.md)     | Someone who didn't write it compares it with `main`, and sorts the findings |
| [/ms-finish-stage](skills/ms-finish-stage/SKILL.md)   | Checks the work, opens the pull requests, merges when told to, cleans up    |

## In a repository

Its `AGENTS.md` has a block for each rule. The script fills what is between the markers:

```md
## Contributing

<!-- agents:contributing -->
<!-- /agents:contributing -->

### Before a pull request

- The checks of this repository
```

- **Add to a rule:** write below its block.
- **Have your own version:** leave the markers out. The script doesn't touch that section, and says which rules have no block.
- **What the shared texts expect in the file:** "Before a pull request", "Plans and docs" (the shared one or its own), and the security rules or a link to them.
- **For Claude Code,** a `CLAUDE.md` with the line `@AGENTS.md`.

The skills go to `.claude/skills`. Other skills there stay.

## Change a rule

1. Change it in `rules` or `skills`, run `node sync.mjs .`, and open a pull request here.
2. After the merge, in a branch of each repository:

   ```bash
   node ../agents/sync.mjs .
   ```

   It takes several folders too, and `--check` only lists what differs. A small change of words can wait for the repository's next pull request.

A text that was changed by hand between the markers is overwritten: the diff of the pull request shows it. The script deletes nothing: it names a file that a shared skill no longer has, but it can't see that a whole skill was renamed or removed here. Remove both by hand.

## Use it yourself

The license is [MIT](LICENSE): take what helps you. The rules name our own bot and our way to merge, so read them before you copy them.
