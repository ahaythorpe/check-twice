// What shipped in each version and the note that caused it. This is the data
// behind /learned. Only real notes go in FEEDBACK: never invent a quote.
export type NoteSource = "own testing" | "outside user" | "peer builder";

export interface Version {
  tag: string; // git tag, also the GitHub release
  name: string;
  date: string; // ISO day (Melbourne)
  shipped: string[];
  drivenBy: string; // the note behind the version, in plain words
  source: NoteSource;
  // Real screenshots for /progress, in public/progress/<tag>/. Each pair is before then after.
  // beforeAt / afterAt: when each picture was taken (Melbourne time), so the order of events is on the page.
  shots?: { what: string; before?: string; after: string; beforeAt?: string; afterAt?: string }[];
  noteAt?: string; // when the tester's note arrived
  // The tester came back and tried the fix: their own words, and a picture of the reply.
  confirmed?: { who: string; at: string; words: string; shot?: string };
}

export interface FeedbackFix {
  date: string; // ISO day
  who: string; // first name or role, with permission
  source: Exclude<NoteSource, "own testing">;
  words: string; // their words, quoted as said
  change: string; // what we changed
  pr: number;
}

export const REPO_URL = "https://github.com/ahaythorpe/check-twice";

// Newest first.
export const VERSIONS: Version[] = [
  {
    tag: "v3.12.0",
    name: "Action First",
    date: "2026-12-16",
    shipped: ["Do this now sits straight under the verdict and above the red flags", "One button copies a checklist to send to family", "What counted most shows every warning sign and the points it added"],
    drivenBy: "A tester on 16 Dec: put the safest action above the flags. add a checklist for family and show which signals counted most.",
    source: "peer builder",
  },
  {
    tag: "v3.11.0",
    name: "Christmas Themes",
    date: "2026-12-16",
    shipped: ["Choose your Christmas theme: Snow. Snow Globe. Beach Santa or World Santa", "Three of the backdrops are Bella's own paintings", "Where are you is now one line that opens so there is still one picker"],
    drivenBy: "Bella on 16 Dec: choose your Christmas theme. with three paintings she made.",
    source: "own testing",
  },
  {
    tag: "v3.10.0",
    name: "Candy Cane Tabs",
    date: "2026-12-16",
    shipped: ["One big tab bar with a turning candy cane frame", "Five glossy bubbles in bubble writing and the page you are on is gold", "The same bar is on every page"],
    drivenBy: "Bella on 16 Dec: a big tab bar in candy cane stripes and bubble writing. something different and fun.",
    source: "own testing",
  },
  {
    tag: "v3.9.0",
    name: "One Picker",
    date: "2026-12-16",
    shipped: ["One picker at the top: Where are you? One tap sets the country and the look", "The twelve sample cards fold under their heading so the page is a third shorter", "The verdict comes to the top of the screen when it lands"],
    drivenBy: "A tester on Merry Shipmas on 16 Dec: two similar pickers confused them. the page was very long and the verdict landed below the fold.",
    source: "peer builder",
  },
  {
    tag: "v3.8.1",
    name: "Every Commit",
    date: "2026-12-16",
    shipped: ["The Progress page counts every version. commit and merged pull request", "Each version card shows how many commits it took", "Tap the count to see exactly those commits on GitHub"],
    drivenBy: "Bella on 16 Dec: make clear all the commits and versions in the app.",
    source: "own testing",
  },
  {
    tag: "v3.8.0",
    name: "Tell the Elf",
    date: "2026-12-16",
    shipped: ["A feedback form on the home page: a score from 1 to 5 and a note", "You see your note back before you send it", "Notes stay private and phone numbers and emails in them are hidden"],
    drivenBy: "Bella on 16 Dec after using another builder's feedback form and liking it.",
    source: "own testing",
  },
  {
    tag: "v3.7.1",
    name: "Parcel Fox",
    date: "2026-12-16",
    shipped: ["The Parcel Fox has its picture on the UK cast and on UK parcel verdicts", "The 3D Elf beside the title is half as big again so you can see it blink", "The floating characters are bigger and the scene moves twice as far as you scroll"],
    drivenBy: "Bella on 16 Dec: the animations were too small to notice on her phone. and she drew the Parcel Fox.",
    source: "own testing",
  },
  {
    tag: "v3.7.0",
    name: "Elf Alive",
    date: "2026-12-16",
    shipped: ["The 3D Elf breathes. blinks and follows your finger with its eyes", "The catch is a short scene: the villain dodges. the Elf throws the net and CAUGHT slams down", "The scene has depth as you scroll and the floating characters scatter on a verdict"],
    drivenBy: "Bella on 16 Dec after seeing better 3D and video elsewhere: the Elf and the catch should move like a hand animated character.",
    source: "own testing",
  },
  {
    tag: "v3.6.8",
    name: "Clear Cards",
    date: "2026-12-16",
    shipped: ["The page tabs are first on the home page with more room between the rows", "The cast cards are solid white and never faded", "The Progress page stands on a light snowy day with two trees"],
    drivenBy: "Three notes from Bella on 16 Dec with screenshots of the cast cards. the Progress page and the tabs.",
    source: "own testing",
  },
  {
    tag: "v3.6.7",
    name: "Elf Guide",
    date: "2026-12-16",
    shipped: ["The Elf asks two yes or no questions then shows one step card at a time", "Paid already puts Call your bank and Freeze your card first", "The Elf's net drops over your region's villain when the last step is done", "Each theme's characters drift behind the page"],
    drivenBy: "Bella's iPhone test on 15 Dec: the Plan Elf did not actually help. And a tester found too many buttons to push.",
    source: "own testing",
  },
  {
    tag: "v3.6.6",
    name: "Pay to Return",
    date: "2026-12-16",
    shipped: ["Any parcel. delivery. customs or return text that asks you to pay is NAUGHTY", "A NICE never says \"No request for money\" when the message names a price", "The Plan Elf shows for these texts too"],
    drivenBy: "Bella's own phone test on 15 Dec: a Sagawa text asking $10 to return a parcel came back NICE.",
    source: "own testing",
  },
  {
    tag: "v3.6.5",
    name: "Open Window",
    date: "2026-12-16",
    shipped: ["The scene shows around the buttons at the top of the home page", "No money request is NICE: one with no amount is NOT SURE and a rushed one is NAUGHTY", "One genuine text is now NOT SURE and the README says so"],
    drivenBy: "Bella's audit list of 16 Dec and her note that the festive background should show behind the buttons.",
    source: "own testing",
  },
  {
    tag: "v3.6.4",
    name: "Money Guard",
    date: "2026-12-16",
    shipped: ["A message that asks you for money is never NICE", "Secrecy. an authority that says you owe. gift card codes or a fee to return a parcel make it NAUGHTY", "30 agent cases test the verdict. the country and the villain together"],
    drivenBy: "Two money asks showed as NICE in the public chat log. Bella's agents plan of 16 Dec made that safety rule S2.",
    source: "own testing",
  },
  {
    tag: "v3.6.1",
    name: "Show the Scene",
    date: "2026-12-16",
    shipped: ["The scene shows behind the whole page. not only the first screen", "World is now called Other", "The 3D Elf looks like the drawn Detective Elf and blinks"],
    drivenBy: "Three notes from Bella on 16 Dec: the background could not be seen. World should be Other. and the Elf looked like a toy.",
    source: "own testing",
  },
  {
    tag: "v3.6.0",
    name: "Elf Agent",
    date: "2026-12-15",
    shipped: ["A 3D Elf that idles. thinks and hops to stamp", "The Plan Elf runs three visible steps and hands you a numbered plan", "Tick \"I already paid\" and calling your bank moves to step 1"],
    drivenBy: "Bella on 15 Dec after testing another builder's app: she wanted agents and 3D animation.",
    source: "own testing",
  },
  {
    tag: "v3.5.8",
    name: "Straight Verdict",
    date: "2026-12-15",
    shipped: ["The World parcel fee sample is NAUGHTY. not NOT SURE", "Every verdict says how sure the Elf is: high. medium or low risk and how many warning signs", "A fee with no currency sign and \"pay now to avoid return\" both count"],
    drivenBy: "A tester's note passed on by Bella on 15 Dec: NOT SURE on a message with several red flags left them unsure how much to trust it.",
    source: "peer builder",
  },
  {
    tag: "v3.5.7",
    name: "Meet the Cast",
    date: "2026-12-15",
    shipped: ["Each character comes on a small stage and says one line", "Villains and Krampus together. The Elf and Santa in their own row", "The line under the main heading is black on white"],
    drivenBy: "Bella's notes of 15 Dec: characters introducing themselves. and villains and good guys apart.",
    source: "own testing",
  },
  {
    tag: "v3.5.6",
    name: "New Faces",
    date: "2026-12-15",
    shipped: ["The Porch Pirate has his picture", "The Elf blinks and the US Santa winks once", "Krampus is the boss of the Scam Squad with six brags of his own"],
    drivenBy: "Four new pictures from Bella on 15 Dec.",
    source: "own testing",
  },
  {
    tag: "v3.5.5",
    name: "Pick Your Christmas",
    date: "2026-12-15",
    shipped: [
      "Four theme chips at the top of the home page change the scene and the cast at once",
      "The page tabs moved to the top and the country question sits under them",
      "Australia is a sunny beach. The US is snow at dusk. The UK has a frosted cottage",
      "The guided tour bar sits in the page and never covers anything",
    ],
    drivenBy: "Bella's theme switcher brief of 15 Dec and her note to move the tabs to the top.",
    source: "own testing",
  },
  {
    tag: "v3.5.4",
    name: "Tinsel Detective",
    date: "2026-12-15",
    shipped: [
      "Every villain brags about its fake trick and every Santa answers: 144 new lines by country",
      "The Elf adds one of four lines to each verdict. The advice stays the same",
      "A boss who names themself and a new address from a stranger are NOT SURE",
      "Krampus swings his sack once and the headings are rounder",
    ],
    drivenBy: "Bella's final polish list and copy brief of 15 Dec.",
    source: "own testing",
  },
  {
    tag: "v3.5.3",
    name: "Straight Answers",
    date: "2026-12-15",
    shipped: [
      "Fake boss and favour openers are never stamped NICE",
      "A cut off message is NOT SURE and the Elf asks for the whole thing",
      "Text PARCEL or MUM or TOLL in iMessage to try a sample. The welcome says you can send a photo",
      "Text without START first and your message is still checked",
      "The chat fits the phone with no scroll bars",
    ],
    drivenBy: "Bella's build list of 15 Dec and two notes from her own phone.",
    source: "own testing",
  },
  {
    tag: "v3.5.2",
    name: "Sender Check",
    date: "2026-12-15",
    shipped: [
      "A message that says it is myGov or a bank but comes from another address is stamped NAUGHTY",
      "A message that names a company and wants a button pressed is never stamped NICE",
      "Broken logos and spelling mistakes count as warning signs",
      "The Elf's number is written under the START button and you can tap it",
      "One line says what to do: Text START. Then paste your scam",
    ],
    drivenBy: "Three testers on 15 Dec: a fake myGov email was not flagged. and two people could not tell how to text the Elf.",
    source: "outside user",
    shots: [{ what: "The START button with the number and the steps", before: "before-start.jpg", after: "after-start.jpg", beforeAt: "15 Dec", afterAt: "15 Dec" }],
  },
  {
    tag: "v3.5.1",
    name: "Real Chat",
    date: "2026-12-15",
    shipped: [
      "The phone on the home page is the real Elf chat. Type in it and it answers",
      "The Christmas scene is the background of the whole page. not a picture in a box",
      "Australia is evergreen with snow and the Christmas tree",
      "Nine villains have their own pictures: four for the UK and five for the rest of the world",
      "Every sample scam card has a big button to press",
    ],
    drivenBy: "Bella on her laptop: the phone looked like a demo and the scene sat in a box.",
    source: "own testing",
    shots: [
      { what: "The phone on the home page", before: "before-phone.jpg", after: "after-phone.jpg", beforeAt: "15 Dec", afterAt: "15 Dec" },
      { what: "The top of the home page in four countries", before: "before.jpg", after: "after-scenes.jpg", beforeAt: "15 Dec", afterAt: "15 Dec" },
    ],
  },
  {
    tag: "v3.5.0",
    name: "Home Scenes",
    date: "2026-12-14",
    shipped: [
      "A drawn Christmas scene for each country at the top of the home page",
      "Pick your country with four buttons at the very top",
      "The START button is inside the scene and higher on a phone",
      "A new section shows the villains the Elf is after in your country",
      "Krampus's sack shows the real total scams asked for. or nothing",
    ],
    drivenBy: "Bella's regional themes canvas: the page layout. not just the colours.",
    source: "own testing",
    shots: [{ what: "The top of the home page in four countries", before: "before.jpg", after: "after-scenes.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.4.0",
    name: "Four Skies",
    date: "2026-12-14",
    shipped: [
      "A look for each country: sunny Australia. snowy USA. cosy UK and a night sky for the rest of the world",
      "Pick your country and the whole page changes: colours. heading letters and sky",
      "The phone on the page is Bella's own shiny silver iPhone picture. at real iPhone proportions",
    ],
    drivenBy: "Bella's design canvas of four regional themes. and her note that the phone was too wide.",
    source: "own testing",
    shots: [
      { what: "One look for everyone. then four", before: "before.jpg", after: "after-themes.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" },
      { what: "The silver iPhone frame on the home page and the web chat", after: "after-frame.jpg", afterAt: "14 Dec" },
    ],
  },
  {
    tag: "v3.3.2",
    name: "Silver Phone",
    date: "2026-12-14",
    shipped: [
      "The web chat sits in a polished silver iPhone frame with a status bar",
      "A green and gold banner with that country's Elf. and the Elf's face beside each reply",
      "One sweep of light across the screen when the chat opens. then still",
    ],
    drivenBy: "Bella's two mock-ups of the chat in a silver phone.",
    source: "own testing",
    shots: [{ what: "The web chat for people with no iPhone", before: "before-chat.jpg", after: "after-chat.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.3.1",
    name: "The Duel",
    date: "2026-12-14",
    shipped: [
      "The caught card is an animated duel between the villain and that country's Santa",
      "The villain's excuse and Santa's comeback pop up as speech bubbles. a different pair each time",
      "Under two seconds. A tap skips it. Still pictures when Reduce Motion is on",
    ],
    drivenBy: "Bella: “animate them”.",
    source: "own testing",
    shots: [{ what: "Frames of the duel. then the finished card in Australia and the US", after: "duel-frames.jpg", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.3.0",
    name: "Good vs Bad",
    date: "2026-12-14",
    shipped: [
      "Every country has its own cast: a Santa. an Elf and five villains. one per kind of scam",
      "Australia: Bin Chicken. Cane Toad. Dodgy Galah. Tax Croc and Drop Bear. with Bella's pictures",
      "Six jokes per villain and a comeback from that country's Santa. different each time",
      "“Other” mode for the rest of the world: no one country's agency is named",
      "Prize scams with a claim link are now stamped NAUGHTY",
    ],
    drivenBy: "Bella: each country should have its own Elves and jokes. good versus bad. like the Bin Chicken. And the rest of the world needs its own mode.",
    source: "own testing",
    shots: [{ what: "A bank scam in Australia. then the caught card in three modes", before: "before-bank.jpg", after: "after-cast.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.2.2",
    name: "Language Elf",
    date: "2026-12-14",
    shipped: [
      "The Elf names the language of a message it cannot fully read",
      "It knows the commonest scam words in ten languages so those scams are stamped NAUGHTY with the foreign word quoted",
      "Any other message in another language is NOT SURE with one question. Never NICE",
      "Free and built in: no message is sent to a translation service",
      "Ten more non-English scams in the test set. All 16 are caught",
    ],
    drivenBy: "The same tester's note about the Japanese scam. and Bella's follow up: what about every other language?",
    source: "outside user",
    noteAt: "14 Dec",
    shots: [
      { what: "A Spanish bank scam with no known brand", before: "before-spanish.jpg", after: "after-spanish.jpg", beforeAt: "14 Dec, 6:42 pm", afterAt: "14 Dec, 6:45 pm" },
      { what: "A harmless Korean message: named and asked about. not cleared", after: "after-korean-harmless.jpg", afterAt: "14 Dec, 6:45 pm" },
    ],
  },
  {
    tag: "v3.2.1",
    name: "Honest Doubt",
    date: "2026-12-14",
    shipped: [
      "A message the Elf cannot read is NOT SURE with one question. It is never stamped NICE",
      "The tester's Japanese Sagawa text is now NAUGHTY and the fake site is named against the real one",
      "Cheap link endings like .top count as a warning sign",
      "14 more of the world's posts and couriers are in the lookalike check",
      "Six non-English scams added to the test set. All caught",
    ],
    drivenBy: "An outside tester: a Japanese fake delivery text came back NICE. “A wrong NICE is the costly mistake.”",
    source: "outside user",
    noteAt: "14 Dec",
    shots: [
      { what: "The same Japanese Sagawa text", before: "before-sagawa.jpg", after: "after-sagawa.jpg", beforeAt: "14 Dec, 6:26 pm", afterAt: "14 Dec, 6:29 pm" },
      { what: "A harmless message the Elf cannot read", after: "after-cannot-read.jpg", afterAt: "14 Dec, 6:29 pm" },
    ],
  },
  {
    tag: "v3.2.0",
    name: "Craft",
    date: "2026-12-14",
    shipped: [
      "The NAUGHTY scroll and seal are never cut off on a phone",
      "Plain Words: no commas or dashes in anything the Elf says",
      "A gold ring on info boxes",
      "In the web chat the Elf and the verdict are small pictures instead of emoji",
    ],
    drivenBy: "Bella's own phone screenshots: the seal grew over the heading and content showed behind the status bar.",
    source: "own testing",
    shots: [{ what: "The NAUGHTY scroll on a phone", before: "before-scroll.jpg", after: "after-scroll.jpg", beforeAt: "14 Dec, 9:09 am", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.1.0",
    name: "Right Country",
    date: "2026-12-14",
    shipped: [
      "Already paid? Pick your bank and tap its own fraud line. Australia, the UK and the US",
      "In the chat: reply PAID, then your bank's name",
      "Report buttons open the report form itself",
      "Every phone number on the checklist is a tap to call link",
      "US and UK visitors get US and UK sample scams",
    ],
    drivenBy: "@elodie's note again: the first fix (v2.2.0) matched sources and villains to the country. This one matches what to do next.",
    source: "peer builder",
    shots: [{ what: "Already paid, on a UK scam", before: "before-paid.jpg", after: "after-paid.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.0.1",
    name: "Use My Art",
    date: "2026-12-14",
    shipped: [
      "The wax seal, the CAUGHT stamp and the Elf now use Bella's own GIFs, each played once",
      "The seal stamp, the villain's CAUGHT moment and the Elf's peek follow the timings in the motion notes",
      "Elf pictures replace emoji. A character with no picture yet shows an “Art coming” card",
    ],
    drivenBy: "Bella: “the UI is not using my generated images”.",
    source: "own testing",
    shots: [{ what: "A NAUGHTY result at 375 px", before: "before-naughty.jpg", after: "after-naughty.jpg", beforeAt: "14 Dec", afterAt: "14 Dec" }],
  },
  {
    tag: "v3.0.0",
    name: "It Works",
    date: "2026-12-14",
    shipped: [
      "Send the Elf a screenshot in iMessage and it reads the words and checks them",
      "The web chat has the same options as iMessage: 1 2 3 BLOCK DEMO as buttons, a photo upload and sample scams",
      "One shared Elf brain writes the replies for both chats",
      "Sources are kept in one file per country. Each one links to the exact official page",
    ],
    drivenBy: "Bella's own phone test: “The message server can no longer read my photo upload. Where is the upload photo and the other pre scam options on the web chat?”",
    source: "own testing",
    shots: [{ what: "A photo uploaded in the web chat, read and stamped", after: "after-chat.jpg", afterAt: "14 Dec" }],
  },
  {
    tag: "v2.3.0",
    name: "Fewer Shrugs",
    date: "2026-12-13",
    shipped: [
      "Ordinary messages come back NICE: words like “urgently”, “overdue” or “asap” on their own are no longer a warning sign",
      "“Hello Dad, can you help me…” is no longer called a scam; it takes a new number or a broken phone plus a money ask",
      "Every NOT SURE now says what would change the verdict",
      "One question instead of a shrug: “Do you know who sent this?” The answer stamps the verdict again, on the page and in the chat (reply KNOWN or UNKNOWN)",
      "20 everyday hand-written messages added to the test set; false alarms on them went from 5 to 0",
    ],
    drivenBy: "@conrs's note: the example buttons were easy, but a message they wrote themselves got NOT SURE.",
    source: "peer builder",
    noteAt: "13 Dec, 11:42 am",
    shots: [
      { what: "A hand-written message with “urgently” in it", before: "before-urgent.jpg", after: "after-urgent.jpg", beforeAt: "13 Dec, 6:07 pm", afterAt: "13 Dec, 6:18 pm" },
      { what: "“Hello dad, can you help me with my tax return”", before: "before-dad.jpg", after: "after-dad.jpg", beforeAt: "13 Dec, 6:07 pm", afterAt: "13 Dec, 6:18 pm" },
      { what: "When the Elf is still unsure, it asks", after: "after-ask.jpg", afterAt: "13 Dec, 6:18 pm" },
    ],
  },
  {
    tag: "v2.2.0",
    name: "Right Country",
    date: "2026-12-13",
    shipped: [
      "Sources match the brand's country: a USPS text cites the FTC and the USPS Inspection Service, a Royal Mail text the UK's NCSC",
      "Nerd Elf's sources: every reason has a numbered citation, and a list underneath names the page, what it says, and links to it",
      "US and UK villains whose jokes need no Aussie slang: Porch Pirate, Fake Banker, Taxman Impostor, Wrong-Number Friend",
      "“Where are you?” under the scan box, and reply US, UK or AU in the chat; otherwise the Elf works it out from the message",
      "Reporting steps for where you are: the FTC and 7726 in the US; 7726, Report Fraud and the 159 bank line in the UK",
      "16 US and UK messages added to the test set; the Trust page shows the score for each country",
    ],
    drivenBy: "@elodie's note: a USPS text was stamped NAUGHTY but cited Australia Post and Scamwatch, and the Bin Chicken joke only makes sense to Australians. It also finishes @lyx's note that the reporting steps were Australia-only.",
    source: "peer builder",
    noteAt: "13 Dec, 12:22 pm",
    confirmed: { who: "@elodie", at: "13 Dec, 6:48 pm", words: "Love it: a US scam text should name US agencies, and the neutral Porch Pirate is perfect.", shot: "elodie-reply.jpg" },
    shots: [{ what: "The same USPS text, before and after", before: "before-usps.jpg", after: "after-usps.jpg", beforeAt: "13 Dec, 6:07 pm", afterAt: "13 Dec, 6:15 pm" }],
  },
  {
    tag: "v2.1.1",
    name: "Lockdown",
    date: "2026-12-13",
    shipped: [
      "@lyx's own message now comes back NAUGHTY (the first part of this fix went live at 5:40 pm, the rest at 5:53 pm)",
      "A request for a password, PIN, one-time code or card details is always NAUGHTY and always the first warning sign",
      "Fake links are named against the real one: “anz-secure-login.com is not anz.com.au”, for 42 brands in Australia, the US and the UK",
      "“URGENT” never hides a stronger reason: the request leads, then the link, then the rest",
      "11 bank-lock messages added to the test set; the score is on the Trust page",
      "Reporting places for the US and UK",
    ],
    drivenBy: "@lyx's note: a bank-lock text asking for a password and card PIN at a lookalike address got only NOT SURE, with just “URGENT” flagged.",
    source: "peer builder",
    noteAt: "13 Dec, 3:24 pm",
    shots: [
      { what: "@lyx's message, now NAUGHTY", after: "after-lyx.jpg", afterAt: "13 Dec, 5:40 pm" },
      { what: "A bank text with a lookalike link: the PIN request leads and the fake site is named", after: "after-anz.jpg", afterAt: "13 Dec, 6:15 pm" },
    ],
  },
  {
    tag: "v2.1.0",
    name: "Seal Slam",
    date: "2026-12-13",
    shipped: [
      "The seal lands with a sparkle burst, on the page and in iMessage",
      "A guided first run: “Lead me” through five steps",
      "Try a real scam: 12 demo messages, and DEMO in the chat",
      "Full report pages, the Naughty List, a web chat, and a Trust page with the score",
    ],
    drivenBy: "Bella's own testing, and studying two other builders' projects, Life RPG and Textmas.",
    source: "own testing",
    shots: [
      { what: "Home page", before: "before-home.jpg", after: "after-home.jpg" },
    ],
  },
  {
    tag: "v2.0.0",
    name: "Santa's Scam Desk",
    date: "2026-12-13",
    shipped: [
      "Scan your own message: paste a text, an email or a link, or add a screenshot",
      "Warning signs quoted from your message, each with its official source",
      "Santa's pick: reply 1 for your Scamwatch report, 2 for the real number and what to say, 3 to warn family, BLOCK to block",
      "Live in iMessage: typing bubble, verdict, animated wax seal",
      "Night-desk look with the Elf, the unfurling scroll and the seal that stamps",
    ],
    drivenBy: "Bella's own review of version 1: the page was too plain, the demo could not check your own message, and the first iMessage reply listed reasons that were not in the message.",
    source: "own testing",
    shots: [
      { what: "Home page", before: "before-home.jpg", after: "after-home.jpg" },
      { what: "A NAUGHTY result", before: "before-result.jpg", after: "after-result.jpg" },
    ],
  },
  {
    tag: "v1.1.0",
    name: "Show your working",
    date: "2026-12-13",
    shipped: [
      "This page: every version with what shipped and what drove it",
      "“You said, we changed” list, ready for the first tester notes",
      "README table for judges: each of the 100 points mapped to proof you can click",
    ],
    drivenBy: "Two jobs left over from version 1. Testers and judges need to see the proof before the look changes in version 2.",
    source: "own testing",
  },
  {
    tag: "v1.0.0",
    name: "First seal",
    date: "2026-12-13",
    shipped: [
      "Companion page: “Don't click it. Text it.” with a 3-bubble iMessage preview",
      "Try it here box with five sample scams",
      "Wax seal that stamps NAUGHTY, NOT SURE or NICE on every verdict",
      "Numbered follow-ups: warn my family, report it, find the real number",
      "Prompt-injection guard, rate limits and a 30-message eval set",
    ],
    drivenBy: "No testers yet. Built from the brief so the first testers have something real to break.",
    source: "own testing",
    shots: [
      { what: "Home page", after: "home.jpg" },
      { what: "A NAUGHTY result", after: "result.jpg" },
    ],
  },
];

// Newest first. Real words only, copied from the Merry Shipmas feedback inbox.
export const FEEDBACK: FeedbackFix[] = [
  {
    date: "2026-12-16",
    who: "A tester",
    source: "peer builder",
    words: "I would move the safest action above the flag list for stressed users, and add a copyable checklist they can send to a family member. Showing which signals affected the score most would also make the verdict easier to trust.",
    change: "Do this now sits above the flags. One button copies a checklist for family. What counted most lists every sign with its points.",
    pr: 122,
  },
  {
    date: "2026-12-14",
    who: "An outside tester",
    source: "outside user",
    words: "A non-English scam slipped through. I pasted a common Japanese fake-delivery text (Sagawa Express \"we missed you, redeliver here\" with a sagawa-redeliver.top link) and got APPROVE: NICE with \"No lookalike links found\". [...] When the language or brand isn't covered, I'd show \"not sure\" instead of NICE, since a wrong NICE is the costly mistake.",
    change: "A message the Elf cannot read is now NOT SURE with one question and never NICE. That Sagawa text comes back NAUGHTY with the fake site named. Cheap link endings and 14 more couriers are checked.",
    pr: 79,
  },
  {
    date: "2026-12-13",
    who: "@conrs",
    source: "peer builder",
    words: "Nothing",
    change: "(That one word is all the inbox preview shows. The fuller note, as Bella passed it on: the examples were easy, but a message they wrote themselves got NOT SURE.) Ordinary hand-written messages now come back NICE, and when the Elf is still unsure it says what would change its mind and asks one question, then stamps again.",
    pr: 65,
  },
  {
    date: "2026-12-13",
    who: "@elodie",
    source: "peer builder",
    words: "I pasted a fake USPS \"$1.99 redelivery fee\" text an…",
    change: "(The note is cut off in the inbox preview; this is as much as was copied.) A USPS text now cites the FTC and the USPS Inspection Service instead of Australia Post and Scamwatch, the villain is the Porch Pirate instead of the Bin Chicken, and the reporting steps are the US ones. You can also tell the Elf where you are.",
    pr: 64,
  },
  {
    date: "2026-12-13",
    who: "@lyx",
    source: "peer builder",
    words: "I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away.",
    change: "Second pass on the same note. The request is now always warning sign 1 with the asking words quoted, card details and one-time codes count too, and a link that copies a brand is named against the real site. 11 rewordings of this text are in the test set and all come back NAUGHTY.",
    pr: 62,
  },
  {
    date: "2026-12-13",
    who: "@lyx",
    source: "peer builder",
    words: "I pasted my own text saying my bank account would be locked today and asking me to verify my password and card PIN at a lookalike domain, but the verdict was only NOT SURE and the single highlighted red flag was the word 'URGENT'. I'd expect asking for a password/PIN to be flagged as NAUGHTY straight away.",
    change: "Any message asking you to verify, confirm or enter a password, PIN or card code is now NAUGHTY on its own, and a link dressed up with words like “secure” and “login” is highlighted as its own red flag.",
    pr: 59,
  },
  {
    date: "2026-12-13",
    who: "@lyx",
    source: "peer builder",
    words: "The reporting steps point to Scamwatch / IDCARE, which may not help users outside Australia — a small note on that",
    change: "The report step, on the page and in the chat, now names where to report in the US (reportfraud.ftc.gov) and the UK (forward the text to 7726, then reportfraud.police.uk).",
    pr: 59,
  },
];

const DAY = new Intl.DateTimeFormat("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
// "2026-12-13" -> "Sun 13 Dec"
export const day = (iso: string) => DAY.format(new Date(`${iso}T00:00:00Z`)).replace(",", "");
