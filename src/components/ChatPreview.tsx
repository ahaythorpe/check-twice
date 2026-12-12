// Three-bubble iMessage preview: what texting Check Twice looks like.
const BUBBLES = [
  { from: "me", text: "START" },
  { from: "me", text: "AusPost: your parcel is on hold. Pay the $1.99 redelivery fee within 24h: auspost-redeliver.help/pay" },
  {
    from: "us",
    seal: true,
    text: "NAUGHTY: fake parcel fee. Don't tap the link or pay. Open the AusPost app yourself to check.",
  },
] as const;

export function ChatPreview() {
  return (
    <figure aria-label="Example conversation with Check Twice" className="mx-auto flex w-full max-w-sm flex-col gap-2 text-left text-[15px] leading-snug">
      {BUBBLES.map((b, i) =>
        b.from === "me" ? (
          <p key={i} className="ml-10 self-end rounded-2xl rounded-br-md bg-[#0a84ff] px-3.5 py-2 text-white">
            {b.text}
          </p>
        ) : (
          <p key={i} className="mr-8 flex items-start gap-2 self-start rounded-2xl rounded-bl-md bg-[#e9e9eb] px-3.5 py-2 text-[#111]">
            <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-naughty text-xs font-bold text-white ring-2 ring-naughty/30">
              ✕
            </span>
            <span>{b.text}</span>
          </p>
        ),
      )}
      <figcaption className="sr-only">You forward a weird text, Check Twice stamps it with a verdict.</figcaption>
    </figure>
  );
}
