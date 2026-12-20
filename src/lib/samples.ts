// Sample messages for the scan box chips. All fictional. Each chip has its own colour.
export const SAMPLE_SCAMS = [
  { label: "Parcel fee", colour: "#c8102e", text: "AusPost: your parcel is on hold due to an unpaid $1.99 redelivery fee. Pay within 24h: auspost-redeliver.help/pay" },
  { label: "Hi Mum", colour: "#e0569b", text: "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?" },
  { label: "Toll fine", colour: "#e0a100", text: "Your Linkt toll account is overdue. Avoid a $150 fine: linkt-payments.info" },
  { label: "Dream job", colour: "#7c4ddb", text: "Congrats! You've been selected for a remote job paying $450/day. Reply YES on WhatsApp" },
  { label: "Netflix", colour: "#1e8e5a", text: "Your Netflix payment failed. Update your card here: netf1ix-billing.com" },
  { label: "Bonus email", colour: "#2b6cb0", text: "Dear team member, your $2,500 bonus has been approved. Confirm your details today to release the payment. HR Rewards Desk" },
  { label: "Gift cards", colour: "#0f8b8d", text: "Hi, it's your boss. I'm in a meeting and need a quick favour. Buy five $100 Apple gift cards and send me the codes here. I'll pay you back today." },
] as const;

// Outside Australia the chips never mention AusPost or Linkt (tester note from @elodie).
export const SAMPLE_SCAMS_US = [
  { label: "Parcel fee", colour: "#c8102e", text: "USPS: your package is on hold due to an unpaid $1.99 redelivery fee. Pay now to avoid return: usps-redelivery-fee.com/pay" },
  { label: "Hi Mom", colour: "#e0569b", text: "Hi Mom, I broke my phone and this is my new number. Can you Zelle me $900 for rent today?" },
  { label: "Bank alert", colour: "#e0a100", text: "Chase Fraud Alert: did you attempt a $1,204.00 Zelle transfer? If not, verify your identity at chase-alerts-verify.com" },
  { label: "Tax refund", colour: "#7c4ddb", text: "IRS Notice: you are eligible for a $1,400 tax refund. Claim it before it expires: irs-refund-claims.com" },
  { label: "Netflix", colour: "#1e8e5a", text: "Your Netflix payment failed. Update your card here: netf1ix-billing.com" },
  { label: "Bonus email", colour: "#2b6cb0", text: "Dear team member, your $2,500 bonus has been approved. Confirm your details today to release the payment. HR Rewards Desk" },
  { label: "Gift cards", colour: "#0f8b8d", text: "Hi, it's your boss. I'm in a meeting and need a quick favor. Buy five $100 Apple gift cards and send me the codes here. I'll pay you back today." },
] as const;
export const SAMPLE_SCAMS_UK = [
  { label: "Parcel fee", colour: "#c8102e", text: "Royal Mail: your parcel is awaiting delivery. Please pay the £1.45 shipping fee: royalmail-redelivery.co/pay" },
  { label: "Hi Mum", colour: "#e0569b", text: "Hi Mum, I've dropped my phone down the loo, this is my new number. Can you transfer £400 for my rent today?" },
  { label: "Bank alert", colour: "#e0a100", text: "Barclays: a new payee was set up on your account. If this was not you, confirm your passcode at barclays-secure-review.co.uk" },
  { label: "Tax refund", colour: "#7c4ddb", text: "HMRC: you are due a tax refund of £276.40. Claim now at hmrc-refunds.claim-portal.com" },
  { label: "Netflix", colour: "#1e8e5a", text: "Your Netflix payment failed. Update your card here: netf1ix-billing.com" },
  { label: "Bonus email", colour: "#2b6cb0", text: "Dear team member, your £2,500 bonus has been approved. Confirm your details today to release the payment. HR Rewards Desk" },
  { label: "Gift cards", colour: "#0f8b8d", text: "Hi, it's your boss. I'm in a meeting and need a quick favour. Buy five £100 Apple gift cards and send me the codes here. I'll pay you back today." },
] as const;
export type Sample = { label: string; colour: string; text: string };
// The rest of the world: no one country's brands.
export const SAMPLE_SCAMS_WORLD = [
  { label: "Parcel fee", colour: "#c8102e", text: "Your parcel is on hold due to an unpaid 1.99 delivery fee. Pay now to avoid return: parcel-hold-pay.com" },
  { label: "Hi Mum", colour: "#e0569b", text: "Hi Mum, I dropped my phone, this is my new number. Can you help me pay a bill today?" },
  { label: "Bank alert", colour: "#e0a100", text: "Your account is locked. Confirm your card PIN now at secure-account-check.com" },
  { label: "Prize", colour: "#7c4ddb", text: "Congratulations! You won 5,000. Claim your prize now at prize-claim-now.com" },
  { label: "Netflix", colour: "#1e8e5a", text: "Your Netflix payment failed. Update your card here: netf1ix-billing.com" },
  { label: "Bonus email", colour: "#2b6cb0", text: "Dear team member, your €2,500 bonus has been approved. Confirm your details today to release the payment. HR Rewards Desk" },
  { label: "Gift cards", colour: "#0f8b8d", text: "Hi, it's your boss. I'm in a meeting and need a quick favour. Buy five 100 Apple gift cards and send me the codes here. I'll pay you back today." },
] as const;
// A real message too, so a first tap can show a NICE (a tester, 20 Dec: "show a NICE example too").
const REAL_TEXT: Sample = { label: "Real text", colour: "#1f7a43", text: "Running late, sorry! Be there by 6:30. Save me a seat?" };

export function samplesFor(country: "AU" | "US" | "UK" | "OTHER" | undefined): readonly Sample[] {
  return country === "US" ? SAMPLE_SCAMS_US : country === "UK" ? SAMPLE_SCAMS_UK : country === "OTHER" ? SAMPLE_SCAMS_WORLD : SAMPLE_SCAMS;
}

// The chips on the page: the scams for your country, then one real text.
export const chipsFor = (country: "AU" | "US" | "UK" | "OTHER" | undefined): readonly Sample[] => [...samplesFor(country), REAL_TEXT];
