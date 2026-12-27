1. **Branch from a fresh `origin/main`:** `feat/…`, `fix/…`, `docs/…`. A change across repositories has the same branch name in each.
2. **Work in a git worktree of your own, always.** Other chats and people work on this repository at the same time, and a folder that looks free may be taken a minute later. The main folder stays on `main`. Run `pnpm install` in the worktree: without it the git hooks that check a commit don't run. Leave branches, servers and files you didn't make alone.

   ```bash
   git fetch origin && git worktree add -b feat/<topic> ../<repository>.<topic> origin/main
   ```

3. **One chat, one branch, one pull request** in each repository it touches. Its stages, and every fix that comes up on the way, are commits on that branch, never a pull request of their own. If that gets too large to review, say so in the plan: where to split it is the owner's decision.
4. **Commits** are [Conventional Commits](https://www.conventionalcommits.org) with the app or package as the scope, and say what changes for the user: `feat(ms-hosting): search a week of what an app printed`. Lines have 100 characters at most.
5. **The author of a commit is who wrote it.** An AI agent never commits as the computer's git user. Claude is `Claude <noreply@anthropic.com>`; another AI uses its own name and its vendor's address. Check `git var GIT_AUTHOR_IDENT` before the first commit.
6. **The GitHub App `mainset--dev` opens and merges pull requests,** never a person's account and never as the author. `gh auth status` has to show a `[bot]`.
7. **Before a pull request:** everything in the list "Before a pull request", below.
8. **Merge once, at the very end, on the owner's word.** `main` keeps one entry for a chat's work, not its history.
   - Before that, everything is done: the review's findings are fixed, and the small things you would name as "left" are asked about now, not after the merge.
   - Then say that it's ready: what is in each pull request, and how you would merge it. **Squash,** the usual way: one commit. **Rebase:** its commits stay, five at most, when each is a change somebody would look for or take back alone.
   - Wait for the answer, also when the request said "fix it and merge it".
   - Both ways go in with "Rebase and merge". GitHub's "Squash and merge" would make the app the author, so squash on the branch first ([the commands](.claude/skills/ms--finish-stage/SKILL.md)).
   - What comes up after the merge is a new branch, with an end of its own.
9. **After the merge:** update local `main`, and remove the branches and worktrees that are merged: yours, your agents', and those other chats left behind. What isn't merged stays. Update the plan, if the work has one.

**Only when the owner asks for it:** deploys, releases, publishing a package, changes on servers or in accounts, deleting data.

When something needs the owner, give the exact steps: where to click or on which machine to run it, what to paste, and what they should see after it.
