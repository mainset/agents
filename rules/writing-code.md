1. **One case, one place.** Look for what exists before you write. Two parts that only look alike, and change for different reasons, stay apart.
2. **Each level does one job.** A function reads as steps of one level, with the details one level below. A layer uses the ones below it, never the ones above.
3. **Types tell the truth.** No `any`, and no cast to silence an error. A function for several types is generic. One for browser and server uses neither the DOM nor Node.js.
4. **Nothing is hardcoded.** What differs by customer, environment, language or theme comes from a config, the data, a translation or a token. A fixed number has a name.
5. **No workarounds.** Fix the cause where it is, also in another repository of ours. If the bug is someone else's, a `// NOTE:` says which one and when this can go.
6. **The next case is a new entry, not a rewrite.** Leave room for it, and don't build it yet.
7. **It fails well.** Wrong input, a timeout, the same call twice or two at once: each has an answer.
8. **It looks like the code around it:** files, structure, names. A name says what it is: `isVisible`, `invoices`, `invoiceById`. One thing has one name everywhere, so a search finds it.
9. **What is no longer used is deleted,** in the same change: the old version of what you split, moved or replaced, with the tests, styles, texts, docs and dependencies only it needed. Nothing is commented out or kept just in case: Git has it. A good refactoring often removes more lines than it adds. Ask the owner before you delete what was unused already, or what others may still use (a published export, an API route, stored data), and say how you checked.
