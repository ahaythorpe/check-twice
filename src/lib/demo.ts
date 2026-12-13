// The demo set (data/demo-scams.json): 10 scams and 2 genuine messages, written
// for the demo and modelled on scam types the named official sources warn about.
// They are never presented as a real person's message.
import demo from "../../data/demo-scams.json";

export interface DemoItem {
  id: string;
  label: string;
  kind: "sms" | "email" | "screenshot";
  from: string;
  text: string;
  expected: "NAUGHTY" | "NICE" | "NOT_SURE";
  based_on: string;
  source_url: string;
}

export const DEMO_ITEMS = demo.items as DemoItem[];

// For the DEMO reply in a chat: scams with no link in them, so the demo can be
// sent as a first reply and nobody is handed a fake link to tap.
const CHAT_DEMOS = DEMO_ITEMS.filter((d) => d.expected === "NAUGHTY" && !/\w\.\w{2,}/.test(d.text.replace(/\$[\d.,]+/g, "")));
export const chatDemo = (turn = Math.floor(Date.now() / 60000)): DemoItem => CHAT_DEMOS[Math.abs(turn) % CHAT_DEMOS.length];
