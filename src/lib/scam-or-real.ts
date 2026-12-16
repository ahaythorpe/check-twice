// Scam or real? (Bella. 17 Dec): what this kind of scam does beside what to
// expect from the real one. Advice only. No commas. No claim that any message is safe.
import type { ScamType } from "./brain";

export const SCAM_OR_REAL: Record<ScamType, [scam: string, real: string][]> = {
  parcel_fee: [["Asks for a small fee through a link", "You find any fee yourself in the courier's own app or site"], ["Uses a web address that only looks like the courier", "The real address is the one you type in yourself"], ["Rushes you before the parcel goes back", "Your tracking number works on the real site"]],
  toll_fine: [["Sends a link to pay right now", "You log in to your toll account yourself"], ["Threatens bigger fees today", "A real bill is still there when you check"]],
  family_impersonation: [["New number and an urgent need for money", "Your family answers on the number you already have"], ["Says they cannot take a call", "A real person can prove who they are"]],
  job_scam: [["Easy money for little work", "A real job has an application and an interview"], ["Asks you to pay or deposit first", "A real employer pays you"]],
  account_phishing: [["Says your account is locked and sends a link", "You open the app yourself and see if anything is wrong"], ["Asks for your password or code", "Staff never need your code"]],
  gift_card_or_crypto: [["Wants gift cards or crypto", "No real business is paid that way by text"], ["Asks you to keep it quiet", "A real request can be checked with someone you trust"]],
  code_theft: [["Asks you to read out or send a code", "A code is only for you to type into the real app"], ["Calls it a mistake and asks for it back", "Nobody needs your code back"]],
  prize: [["You won something you never entered", "You remember entering a real competition"], ["Pay or confirm to claim it", "A real prize does not charge you"]],
  gov_impersonation: [["Offers a refund or threatens you by link", "You sign in to the government site you type yourself"], ["Comes from an odd sender address", "Official mail matches the official name"]],
  investment: [["Promises fast or sure profit", "Real investing never promises a return"], ["Limited spots so decide today", "A licensed adviser gives you time"]],
  suspicious_link: [["Pushes you to tap a link", "You can find the same page yourself"], ["The address looks odd or shortened", "The real address matches the company name"]],
  none: [["Asks for money or codes or a login", "A real message can wait while you check"]],
};
