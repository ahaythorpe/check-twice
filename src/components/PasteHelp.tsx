// Plain steps for getting a message into the scan box. Opens in place.
export function PasteHelp({ canReadImages = false }: { canReadImages?: boolean }) {
  return (
    <details className="w-full max-w-xl text-left text-sm text-muted">
      <summary className="cursor-pointer font-semibold underline underline-offset-2">How do I get my message in the box?</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>Open the weird text or email. Don&apos;t tap any link in it.</li>
        <li>
          Press and hold the message, then tap <strong>Copy</strong>.
        </li>
        <li>
          Come back here, tap <strong>Paste what I copied</strong>, then <strong>Check it twice</strong>.
        </li>
        {canReadImages && (
          <li>
            Or take a screenshot of it and tap <strong>Upload a screenshot</strong>.
          </li>
        )}
        <li>On an iPhone you can skip all this: tap the red button and forward the message to the Elf.</li>
      </ol>
    </details>
  );
}
