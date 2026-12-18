// One paste. one verdict (a builder. 18 Dec: "shorten the flow: one paste. one verdict"). The small rule for that
// lives here so it can be tested. There is no install and no share-sheet entry: the Linq challenge is "no app download".

/** A paste into an empty box is checked at once when it looks like a whole message and not a word. */
export function shouldAutoCheck(pasted: string, draft = ""): boolean {
  return !draft.trim() && pasted.trim().length >= 20 && /\s/.test(pasted.trim());
}
