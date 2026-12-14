// Phone numbers you can tap. Any number in a line of help text becomes a tel:
// link, and the SMS short code 7726 becomes an sms: link. In iMessage numbers
// are written plain and the phone makes them tappable itself.
import { Fragment } from "react";
import { telHref } from "@/lib/agents";

// Bank and help lines as they are written in our data: 13 2221, 132 032, 1800 595 160,
// 0800 3891 652, 03457 404 404, 0300 123 2040, +44 1226 261 010, 1-800-935-9935, 159.
const PHONE = /(\+\d{2} ?\d{3,4} ?\d{3} ?\d{3,4}|\b1-\d{3}-\d{3}-\d{4}\b|\b1[38]00 ?\d{3} ?\d{3}\b|\b0\d{3,4} ?\d{3,4} ?\d{3,4}\b|\b13 ?\d{2} ?\d{2}\b|\b13\d ?\d{3}\b|\b7726\b|\b159\b)/g;

export function TelLink({ number, className = "" }: { number: string; className?: string }) {
  const sms = number === "7726";
  return (
    <a href={sms ? "sms:7726" : telHref(number)} data-tel className={`font-semibold whitespace-nowrap underline underline-offset-2 ${className}`}>
      {number}
    </a>
  );
}

export function WithTel({ text }: { text: string }) {
  const parts = text.split(PHONE);
  return (
    <>
      {parts.map((part, i) => (i % 2 ? <TelLink key={i} number={part} /> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
