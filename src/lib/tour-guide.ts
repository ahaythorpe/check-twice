// The tour guide on Home (Bella. 21 Dec: more character and country humour. an Aussie Bin Chicken. lead people to the agents).
// Each country's parcel villain shows you around. Every joke carries one true scam tip. No commas and no dashes in our own words.
import type { CastCountry } from "./villains";

export const GUIDE_JOKES: Record<CastCountry, string[]> = {
  AU: [
    "Oi mate. I dig through bins for a living and even I would not tap that link.",
    "A $1.99 parcel fee? I have found fresher rubbish at Bondi on Boxing Day.",
    "I pinched your chips. I did not send that text. AusPost did not either.",
    "She'll be right is not a plan. Ask the Elf before you pay.",
  ],
  US: [
    "I swipe parcels off porches and even I know USPS never texts you a fee.",
    "That toll text? Phonier than my eye patch.",
    "Free gift card? Friend the only free thing here is the ketchup.",
    "Put down the eggnog. Ask the Elf before you tap.",
  ],
  UK: [
    "I go through bins for a living and that text is still the worst thing I have smelled.",
    "Royal Mail texting you for £1.99? Pull the other one. It has sleigh bells on.",
    "Put the kettle on first. Real post can wait for a cuppa.",
    "Mind the gap between that link and the real website.",
  ],
  OTHER: [
    "I live in the lost parcel pile. No real courier ever texted me for coins.",
    "That link went round the world twice and nobody wanted it.",
    "In every language hurry up and pay means slow down.",
    "Lost in translation? Ask the Elf before you tap.",
  ],
};
