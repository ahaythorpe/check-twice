// Plain steps for getting a message into the scan box. Opens in place.
export function PasteHelp() {
  return (
    <details className="w-full max-w-xl text-left text-sm text-muted">
      <summary className="cursor-pointer font-semibold underline underline-offset-2">How do I get my message in the box?</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>Open the weird text or email. Don&apos;t tap any link in it.</li>
        <li>
          Press and hold the message. Then tap <strong>Copy</strong>.
        </li>
        <li>
          Come back here. Tap <strong>Paste</strong>. Then tap <strong>Check it twice</strong>.
        </li>
        <li>
          Or take a screenshot of it and tap <strong>Screenshot</strong>. The words are read on your own device.
        </li>
        <li>On an iPhone you can skip all this: tap the red button and forward the message to the Elf.</li>
      </ol>
    </details>
  );
}
