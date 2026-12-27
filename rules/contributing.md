1. **Branch from a fresh `origin/main`:** `feat/…`, `fix/…`, `docs/…`. A change across repositories has the same branch name in each.
2. **Work in a git worktree of your own, always.** Other chats and people work on this repository at the same time, and a folder that looks free may be taken a minute later. The main folder stays on `main`. Run `pnpm install` in the worktree: without it the git hooks that check a commit don't run. Leave branches, servers and files you didn't make alone, except for what point 11 cleans up after a merge.

   ```bash
   git fetch origin && git worktree add --no-track -b feat/<topic> ../<repository>.<topic> origin/main
   ```

3. **One chat, one worktree, one branch, one pull request** in each repository it touches. Your agents work in worktrees of their own, and their branches are merged into yours before the review. Open the pull request when the first stage is done. Every later stage, fix and review finding is a new commit in it, never a pull request of its own. Its description always says what is done and what is left. If it gets too large to review, say so: where to split it is the owner's decision.
4. **Keep up with `main`:** `git merge origin/main` before each stage and before the merge. Don't rebase or force-push an open pull request: what the owner has already reviewed stays as it was.
5. **Commits** are [Conventional Commits](https://www.conventionalcommits.org) with the app or package as the scope, and say what changes for the user: `feat(ms-hosting): search a week of what an app printed`. Lines have 100 characters at most.
6. **On the branch, the author of a commit is who wrote it.** An AI agent never commits as the computer's git user. Claude is `Claude <noreply@anthropic.com>`; another AI uses its own name and its vendor's address. Check `git var GIT_AUTHOR_IDENT` before the first commit.
7. **The GitHub App `mainset--dev` opens and merges pull requests,** never a person's account. `gh auth status` has to show a `[bot]`. On `main` the app is the author, and who wrote the code is the co-author.
8. **At the end of each stage:** everything in the list "Before a pull request", below. Before the merge, again only if `main` changed a package you changed.
9. **Merge only when one of these is true:**
   - everything in the plan is done;
   - a large stage is done, and the plan says that it's merged on its own;
   - the owner asks for it.

   A finished fix, a small stage or a passed check is no reason to merge. In the first two cases, fix what the review found, ask about the small things you would name as "left", say what is in each pull request, and wait for the owner's word.

10. **Always "Squash and merge":** one pull request is one commit on `main`. Its title says what changes for the user and ends with the number, `(#45)`. Its text is short and names who wrote it with `Co-authored-by:` ([the commands](.claude/skills/ms-finish-stage/SKILL.md)).
11. **After the merge:** update local `main`, and remove the branches and worktrees that are merged: yours, your agents', and those other chats left behind. What isn't merged stays. The next large stage starts with a new branch from a fresh `main`, never on the merged one.

**Only when the owner asks for it:** deploys, releases, publishing a package, changes on servers or in accounts, deleting data.

When something needs the owner, give the exact steps: where to click or on which machine to run it, what to paste, and what they should see after it.
