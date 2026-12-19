// The notes behind the fixes. in three parts that never mix (the marking key counts
// people outside the hackathon apart from other builders). First names and handles
// only. used with permission. `words` are theirs exactly. `summary` is ours.
export type Part = "outside" | "builder" | "own";
export interface Note {
  part: Part;
  who: string;
  date: string;
  time?: string; // when the note arrived. Sydney time
  words?: string;
  summary?: string;
  fix: string;
  tag: string;
  pr?: number;
  was?: string; // the verdict then
  now?: string; // and now
  proof?: string[]; // a photo of the message as it arrived. in public/progress. no surnames or numbers
  shots?: [before: string | undefined, after: string]; // files in public/progress/story
  back?: boolean; // they came back and used it again
}

export const NOTES: Note[] = [
  { part: "builder", who: "@aratagandesblood", date: "2026-12-19", time: "14:47", words: "The verdict card sits below the phone, so I had to scroll to read the full reasons. Moving it higher up would help.", summary: "They tried the Parcel fee sample and got a clear NAUGHTY with DO NOT TAP. DO NOT PAY, and a dentist message that was correctly NICE.", fix: "On a laptop the card sits beside the phone. On a phone it lands at the top of the screen after a check. The reasons are open on it.", tag: "v3.61.0", pr: 215 },
  { part: "builder", who: "@talos-ii", date: "2026-12-19", time: "02:11", words: "the site felt a little over-decorated, and seemed to steer me toward the web more than iMessage. I wonder if, given Linq, the iMessage screen might deserve the focus.", summary: "They also called it a wonderfully practical app where suspicious content is checked in the same messaging app it arrived in.", fix: "Home leads with iMessage: the Linq START button, the number and three steps. The web phone is for people without an iPhone. Themes fold into one line.", tag: "v3.51.0" },
  { part: "builder", who: "@elias", date: "2026-12-18", time: "20:47", words: "after the verdict, the full result card sits far below the sample messages, so I had to scroll a long way to find the Do-this-now steps. Putting that card right under the phone chat would help.", summary: "They liked the 9 point breakdown, the highlighted words and the copyable note for family.", fix: "The result card lands right under the phone chat.", tag: "v3.50.0" },
  { part: "builder", who: "@xulq002", date: "2026-12-18", time: "17:50", words: "the path is long: I had to forward the text I received to the site to get it checked, instead of the check happening where the message already is. Suggestion: shorten the flow — one paste, one verdict — or a share-sheet entry so forwarding is a single tap.", summary: "They said the cartoon look fits the Christmas theme and feels friendly.", fix: "One paste gives a verdict and Paste and check reads what you copied. On iPhone you forward the text to the Elf in iMessage. Nothing to install.", tag: "v3.47.0" },
  { part: "builder", who: "@shenrui20071026", date: "2026-12-18", time: "16:36", words: "make the verdict and safe reply visible without scrolling inside the embedded frame, since they were easy to miss at first.", summary: "They quoted a 98% verdict. The app never shows a percentage. It shows points.", fix: "The result scrolls into view and fits a small frame, with the reply for family on screen.", tag: "v3.45.0" },
  { part: "builder", who: "@tsai-qd", date: "2026-12-18", time: "16:08", words: "The embedded preview here was blank, so opening in a new tab mattered.", summary: "They also quoted a 98% verdict. The app never shows a percentage. It shows points.", fix: "The score now opens to show how the points add up. The blank preview is still not reproduced. The popup and the clipping in embedded pages are fixed.", tag: "v3.43.0" },
  { part: "builder", who: "@chaol2562", date: "2026-12-18", time: "14:39", words: "a big \"Do not pay / do not tap\" line at the top would help panicked users.", summary: "They said the one tap samples are perfect for non-technical users.", fix: "A big red DO NOT TAP. DO NOT PAY. line sits at the top of a warning and is worded for the scam.", tag: "v3.41.0" },
  { part: "builder", who: "@plucky-koala", date: "2026-12-18", time: "12:26", words: "'Hello, Santa' popup covered the desk on load, and in the embedded view the verdict card is clipped right ('Don't click. Don't...' cut off) with the elf overlapping, so final advice is hard to read. Fix overflow.", fix: "The popup stays out of embedded pages and off START. The verdict wraps and nothing is cut off at 260 to 420 px.", tag: "v3.35.0" },
  { part: "builder", who: "@unisong", date: "2026-12-18", time: "12:23", words: "\"Too busy? Calm view\" repeats 5 times down the page—one toggle in the top bar cuts clutter for anxious readers—and the verdict card below repeats the chat bubble.", summary: "They called it a warm, practical concept for parents.", fix: "Calm view has one switch in the top bar. The phone says the verdict once and points to the card.", tag: "v3.31.0", pr: 183 },
  { part: "builder", who: "@rexchen1126", date: "2026-12-18", time: "12:40", words: "sample pills auto-start scanning and disable \"Check it twice\", which surprised me", summary: "An AI-assisted test run on their behalf, as they disclosed.", fix: "Each sample says it checks at once. The sample shows as your own chat bubble first.", tag: "v3.30.1", pr: 180, shots: [undefined, "samples-after"] },
  { part: "builder", who: "@jammyverse", date: "2026-12-18", time: "11:07", words: "the results page is still quite long. A concise summary of the key risks and next steps, with detailed explanations expandable, could help", fix: "The result shows what to do and the key risks. The explanations open with Show the details.", tag: "v3.28.0", pr: 174, shots: ["short-before", "short-after"] },
  { part: "builder", who: "@josedelbanks", date: "2026-12-18", time: "10:49", words: "it compared the link to correos.es (Spain). Matching the courier to the user's country would help.", fix: "The post office is picked from clues in the message. With no clue none is named.", tag: "v3.27.0", pr: 170, shots: ["correos-before", "correos-after"] },
  { part: "builder", who: "@liu-5", date: "2026-12-18", words: "a shareable verdict link would help people warn family members.", summary: "They also saw a blank preview inside Merry Shipmas. I could not make it happen again so that part is not fixed.", fix: "Share a warning link sends a page with the kind of scam and what to do. Never the message.", tag: "v3.26.0", pr: 168, shots: ["share-before", "share-after"] },
  { part: "builder", who: "@ul7ragamer", date: "2026-12-18", words: "the actual thinking process is quite hidden and very sudden. You could maybe add like a fun little loading bar there.", fix: "A loading bar with the 3D Elf shows each finding as it is made.", tag: "v3.25.0", pr: 167, shots: ["thinking-before", "thinking-after"] },
  { part: "builder", who: "@duc-34", date: "2026-12-18", summary: "The score and marked words were clear to them and they asked for a one tap copy of the family reply.", fix: "The copy button is live and the score now shows on its own line.", tag: "v3.24.0", pr: 166, shots: ["score-before", "score-after"] },
  { part: "builder", who: "@duc-34", date: "2026-12-17", time: "17:00", back: true, words: "add a one-tap copy for the family reply so older users do not have to select text manually.", summary: "They also asked for the risky phrases to be highlighted in the message.", fix: "The family message has its own copy button. The marked message is labelled.", tag: "v3.23.0", pr: 164, shots: ["family-copy-before", "family-copy-after"] },
  { part: "builder", who: "@rafatsayed180", date: "2026-12-17", time: "15:13", words: "a \"Hi Mom\" scam in Dari was called Arabic and Not sure.", summary: "They also asked for a warning on real code texts and a translate button.", fix: "Dari scams are caught directly. Code texts warn you. A translator button helps with the rest.", tag: "v3.19.8", pr: 159, was: "NOT SURE", now: "NAUGHTY", shots: ["dari-before", "dari-after"] },
  { part: "builder", who: "@adams", date: "2026-12-17", time: "15:11", words: "my first tap on Parcel fee + Check it twice said 'paste a message first' with an empty box", fix: "An early tap is remembered and checked. Calm view sits under the paste box.", tag: "v3.19.7", pr: 158, shots: ["first-tap-before", "first-tap-after"] },
  { part: "builder", who: "@mauribntz", date: "2026-12-17", time: "14:34", words: "swap Calm view's bright white for a softer/darker green", summary: "They also asked for a down arrow on Home and tabs of one size.", fix: "All three are done. Calm view is soft green with an arrow and matching tabs.", tag: "v3.19.6", pr: 155, shots: ["tweaks-before", "tweaks-after"] },
  { part: "builder", who: "@wenfeng", date: "2026-12-17", time: "14:13", words: "one warning line is cut off ('Real couriers don't text yo')", summary: "They also saw a white preview box on Merry Shipmas.", fix: "Warnings are whole from the first moment. The page is dark green while it loads.", tag: "v3.19.5", pr: 154, shots: ["whole-words-before", "whole-words-after"] },
  { part: "outside", who: "Shane", date: "2026-12-16", back: true, words: "do you want me to use the app with another possible scam message?", summary: "Shane came back and wrote an investor scam. The Elf let it through.", fix: "Pitches that promise fast money are a scam type of their own now.", tag: "v3.16.1", pr: 129, was: "NICE", now: "NAUGHTY", shots: ["investor-before", "investor-after"], proof: ["story/said-shane.jpg"] },
  { part: "outside", who: "Delia", date: "2026-12-16", back: true, summary: "Delia came back with a fake courier text that asks you to reply Y to get the link.", fix: "Reply to unlock the link is a warning sign. So is a link with a fake ending.", tag: "v3.16.2", pr: 131, was: "NICE", now: "NAUGHTY", proof: ["story/said-delia.jpg"] },
  { part: "outside", who: "Shane", date: "2026-12-16", words: "a bit vertigo in a tech way", summary: "So many buttons at the very top felt daunting.", fix: "One tap on Calm view leaves four plain buttons.", tag: "v3.16.5", pr: 134, shots: ["busy-before", "calm-after"], proof: ["story/said-shane-buttons.jpg"] },
  { part: "outside", who: "Ragen", date: "2026-12-15", summary: "A fake myGov email from a boxing club address was not called a scam.", fix: "An email that says it is myGov must come from a myGov address.", tag: "v3.5.2", was: "NOT SURE", now: "NAUGHTY", shots: ["mygov-before", "mygov-after"], proof: ["story/said-ragen.jpg"] },
  { part: "outside", who: "Shri and Delia", date: "2026-12-15", summary: "They could not tell which number to text or what to send.", fix: "One tap texts START and the number is in plain sight.", tag: "v3.5.2", shots: ["start-before", "start-after"], proof: ["story/said-shri.jpg"] },
  { part: "builder", who: "@li-ning", date: "2026-12-17", time: "13:13", words: "yet still marked \"Hey mum\" as red flag 1 with the New number reason.", fix: "A NICE message has nothing marked. The count says the top 3 are listed.", tag: "v3.19.4", shots: ["nice-mark-before", "nice-mark-after"] },
  { part: "builder", who: "@duc-34", date: "2026-12-16", words: "I would move the safest action above the flag list for stressed users", fix: "Do this now comes first. One tap copies a checklist for family.", tag: "v3.12.0", pr: 122, shots: ["action-before", "action-after"] },
  { part: "builder", who: "@dlong", date: "2026-12-16", summary: "Written in Chinese: reporting took two hidden steps and the quick replies ran off the edge.", fix: "One button copies the report and opens the form. Every reply shows.", tag: "v3.13.0", pr: 123, shots: ["replies-before", "replies-after"] },
  { part: "builder", who: "@s755102", date: "2026-12-16", words: "the scan box sits far down a long page", fix: "Check a message sits at the top and follows you down.", tag: "v3.13.0", pr: 123, shots: ["shortcut-before", "shortcut-after"] },
  { part: "builder", who: "@yeluo", date: "2026-12-16", words: "+2pts for 'Chinese, I read English best' punishes language itself", fix: "A language adds no points and is never a warning sign.", tag: "v3.16.8", pr: 137 },
  { part: "builder", who: "@wang-5", date: "2026-12-16", time: "18:56", words: "Putting the paste-and-check box first, above the fold", fix: "The paste box is on the first screen under the themes.", tag: "v3.19.0" },
  { part: "builder", who: "@syahberry77", date: "2026-12-16", time: "18:53", words: "put verdict + Do this now first in larger type and collapse the extra sections", fix: "Both are bigger and the extras start shut.", tag: "v3.19.0" },
  { part: "builder", who: "@tarwin", date: "2026-12-16", time: "18:44", words: "it started to get way too distracting way too quickly", fix: "Checking a message now comes before the extras. The themes stay.", tag: "v3.19.0" },
  { part: "builder", who: "@amanshah0844", date: "2026-12-16", words: "I wanted a one-line “what to do next” (block/report) above the fold on mobile.", fix: "Block sender and Report it sit in one row under Do this now.", tag: "v3.15.1", pr: 125 },
  { part: "builder", who: "@mrx960626", date: "2026-12-16", words: "two similar pickers at the top (theme + country) confused me, the page is very long, and the verdict lands below the fold after scanning.", fix: "One picker. A shorter page. The verdict comes to the top of the screen.", tag: "v3.9.0", pr: 119 },
  { part: "builder", who: "@lix-7", date: "2026-12-15", words: "it said NOT SURE for a message with several classic red flags, so I was unsure how much to trust it.", fix: "The parcel sample is NAUGHTY and every verdict says how sure it is.", tag: "v3.5.8", pr: 104, was: "NOT SURE", now: "NAUGHTY" },
  { part: "builder", who: "@taiga", date: "2026-12-14", words: "a wrong NICE is the costly mistake", fix: "A message the Elf cannot read is never NICE.", tag: "v3.2.1", pr: 79, was: "NICE", now: "NAUGHTY", shots: ["sagawa-before", "sagawa-after"] },
  { part: "builder", who: "@lyj3178436141", date: "2026-12-17", words: "Calm view 在页脚附近不够显眼，建议放到顶部", summary: "Calm view was too hard to find. A copied report should say which country to send it to.", fix: "Calm view is at the top and the copied report names the reporting line. Repeat buttons are gone from Home.", tag: "v3.19.3", pr: 148 },
  { part: "builder", who: "@lyx", date: "2026-12-13", words: "I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away.", fix: "Asking for a password or PIN or code is NAUGHTY on its own.", tag: "v2.1.1", pr: 62, was: "NOT SURE", now: "NAUGHTY", shots: [undefined, "lyx-after"] },
  { part: "builder", who: "@elodie", date: "2026-12-13", back: true, words: "Love it: a US scam text should name US agencies, and the neutral Porch Pirate is perfect.", summary: "Said after trying the fix. A US text had cited Australia Post.", fix: "Sources. villains and reporting steps match your country.", tag: "v2.2.0", pr: 64, shots: ["usps-before", "usps-after"], proof: ["v2.2.0/elodie-reply.jpg"] },
  { part: "builder", who: "@conrs", date: "2026-12-13", summary: "An ordinary message they wrote themselves was marked as a scam.", fix: "Everyday messages wrongly flagged went from 5 in 20 to 0 in 20.", tag: "v2.3.0", pr: 65, was: "NAUGHTY", now: "NICE", shots: ["dad-before", "dad-after"] },
  { part: "own", who: "Bella", date: "2026-12-16", summary: "I replied Unknown. 1 to a NOT SURE and the Elf said NICE.", fix: "A short reply can never turn a warning into a NICE.", tag: "v3.16.2", pr: 131, was: "NICE", now: "NAUGHTY", shots: ["unknown-before", "unknown-after"] },
  { part: "own", who: "Bella", date: "2026-12-16", summary: "A fake bonus email landed in my own inbox.", fix: "A bonus you must confirm is NAUGHTY in any currency. Payslips stay NICE.", tag: "v3.16.1", pr: 129, was: "NOT SURE", now: "NAUGHTY", shots: ["bonus-before", "bonus-after"] },
  { part: "own", who: "Bella", date: "2026-12-16", summary: "The Plan Elf said 4 of 4 while the checklist under it said 0 of 6.", fix: "They are one list now.", tag: "v3.16.4", pr: 133 },
];

// Kind words with no change asked. Their words exactly.
export const KIND: { who: string; time: string; words: string; date?: string }[] = [
  { who: "A tester (handle to add)", date: "19 Dec", time: "", words: "What a beautiful project! It's well designed, clear instructions and fun to play!" },
  { who: "@geerken", time: "15:07", words: "I thought the idea was lovely and really clear. This was one of my favorite experiences!" },
];

// Notes received and recorded but not built yet. Their words exactly. Never counted as fixed.
export const WAITING: { who: string; time: string; words: string; state: string }[] = [];

export const PARTS: { id: Part; title: string; line: string }[] = [
  { id: "outside", title: "External feedback: outside users", line: "Real people (20 points) and Progress (40 points). The only people we count as users." },
  { id: "builder", title: "Internal testers: other hackathon builders", line: "Progress (40 points): feedback fixes. They tested it and did not build it. They are not counted as users." },
  { id: "own", title: "My own testing", line: "Progress (40 points): feedback fixes. I texted the Elf my own scams and fixed what it missed." },
];

// The four questions judges score. word for word from merryshipmas.com/rules (read 17 Dec 2026).
export const KEY = [
  { id: "moved", points: 40, ask: "How far did you move?" },
  { id: "works", points: 20, ask: "Does it work?" },
  { id: "people", points: 20, ask: "Do real people use it?" },
  { id: "remember", points: 20, ask: "Do I remember it?" },
] as const;
export const KEY_SOURCE = "https://merryshipmas.com/rules";
