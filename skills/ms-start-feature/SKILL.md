---
name: ms-start-feature
description: Start a new feature or a new stage of one - understand the request, question it, write the plan with its scenarios, then build it test first
argument-hint: '[what to build, for whom and why - a rough draft is fine]'
disable-model-invocation: true
---

Start this work:

$ARGUMENTS

If nothing is written above, ask what to build, for whom and why. The rules are in `AGENTS.md`. You own the result: how it's split, whether it works, whether it's safe.

## 1. Understand the request

It may be a rough draft, with wishes and worries mixed. Take it apart:

- **Who it is for,** and what bothers them today.
- **The result:** that person's path, step by step, until they have what they came for.
- **The first real use:** which app or person of ours tries it first.
- **Must have,** and **not now.** For each "not now": what has to be recorded or left open already, so that adding it later isn't a rewrite. (No payments yet, but usage is measured from the first day.)
- **What there will be more of:** providers, products, languages, servers, frameworks, options.
- **The owner's worries:** money, security, reputation, breaking what people already use. Each one becomes a scenario.

What the request doesn't say, look up. What you can't look up, ask in step 3.

## 2. Read

- The plan, the docs and the decisions that `AGENTS.md` names in "Plans and docs".
- The security rules that `AGENTS.md` has or names.
- Who uses this today, and what would break for them.
- The code this will touch, in every repository, and what can be reused.
- `git fetch`, the open branches and worktrees: is someone working on the same files?

Change nothing yet.

## 3. Question and ask

One message:

- **What you would do differently,** and why: a flaw in the idea, a risk, a simpler way, something that already exists.
- **Decisions only the owner can make:** the options, the one you recommend, and what it costs to change it later. What is cheap to change later, decide yourself and write it down.
- **What you need from the owner before you start:** accounts, keys, access.

## 4. Plan

Write it where "Plans and docs" in `AGENTS.md` says. When that is a public place, nothing private is in it:

- **What the user gets,** and what is not in this version.
- **Scenarios:** _Given_ …, _when_ …, _then_ …. The main path, every refusal, every limit, every worry from step 1, and what an attacker would try.
- **Decisions,** with the reason for each.
- **Architecture:** which repository, package and layer, what is reused, what is exported or goes to a shared package.
- **Security:** who might attack, what stops them, what they would have if it didn't.
- **Cost:** what it adds to our bills, to what people download, to a build's time and to what we maintain. What we measure, and what stops someone who abuses it.
- **For those who use it already:** what breaks, and what they have to do.
- **Stages:** each one useful alone, with its scenarios. They are commits on one branch, and one pull request in each repository. If that is too large to review, propose where to split it, and say which stage is merged on its own.
- **What only the owner can do** (an account, a release), with the exact steps, and before which stage.
- **Later, without a rewrite:** what we expect to add, and where it will fit.

Then stop, and wait until the owner agrees with the plan and its scenarios.

## 5. Build, stage by stage

1. A worktree of your own with a branch from a fresh `origin/main`, in every repository you change, with the same branch name in each. Never work in the main folder: other chats use it too. The command is in `AGENTS.md`, "Contributing".
2. First the tests of the stage's scenarios, each one seen to fail. Then the code, scenario by scenario: the least that passes, then clean up. Security scenarios aren't left for the end.
3. Split work between agents when the parts don't depend on each other, each in its own worktree. Check their work yourself: read what they changed, run the tests of that, and don't pass on what you haven't seen.
4. Write the docs in the same stage, in the places "Plans and docs" in `AGENTS.md` names: how to use it, and why it is built this way. A decision says what was weighed, and what would make us choose again. Keep the plan up to date: what is done and what is left.
5. When a decision comes up that the plan doesn't have, and it is expensive to change later, ask.
6. After a stage, commit and push it. The first one opens the pull request; each later one updates its description: what is done and what is left. Then stop and report. If the owner asked to go on by yourself, bring in `main` and start the next stage on the same branch, until something needs the owner. When it's merged, and how: `.claude/skills/ms-finish-stage/SKILL.md`.
