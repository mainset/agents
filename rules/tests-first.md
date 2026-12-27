The order is always the same: plan, scenarios, tests, code.

1. **Scenarios (BDD).** The plan says what a person does and sees: _Given_ …, _when_ …, _then_ …. The main path, every refusal, every limit, and what an attacker would try. For a feature the owner agrees to them before it is built.
2. **Tests (TDD).** Write the tests for the stage's scenarios and see each one fail for the right reason. Only then write the code, one scenario at a time: the least that passes, then clean up. A bug gets its test first too.
3. **The code follows the test, never the other way round.** Don't weaken, skip or delete a test to make it pass. If a scenario turns out to be wrong, say so: changing it is the owner's decision.
4. **The test's name says the behavior,** in the scenario's words: `it('refuses a slug another workspace has')`.
5. **The cheapest kind that proves it:** a unit test for a rule, an integration test for what a program answers, writes and stores, an e2e test for a feature's main path.
6. **Check results, not calls,** so the test survives a cleanup of the code. Fake only what isn't ours. A security test has to fail when its check is removed.
7. **The same result every time.** A test doesn't depend on another test, the real time or the internet. One that fails now and then is a bug: fix it, don't just run it again.
8. **Everything you write is tested.** Every scenario, refusal and security check has its test, without exception. In each file you add or change, old ones too, at least 98% of the lines and 95% of the branches are covered: `pnpm test:changed` fails below that. This is the minimum, not the goal: name what stays uncovered in the pull request, and why. Never lower the numbers, take a file out of the count or hide a line from it. Only the owner makes an exception.
9. **Run only the tests your change can break.** While you write: the test file you work on, `pnpm test <path>`. At the end of each stage: `pnpm test:changed`, once. After a later fix: only the tests of that fix. The whole suite runs only when the owner asks, or by itself when `package.json` or the test setup changed.
