// One-tap START button. It only links once the real Linq number is set
// (LINQ_PHONE_E164), so nobody texts a placeholder number by accident.
const LINQ_NUMBER = process.env.LINQ_PHONE_E164?.trim();
export const SMS_LINK = LINQ_NUMBER && /^\+\d{8,15}$/.test(LINQ_NUMBER) ? `sms:${LINQ_NUMBER}?&body=START` : undefined;

export function StartButton() {
  if (SMS_LINK) {
    return (
      <a href={SMS_LINK} data-start className="btn btn-primary w-full max-w-sm text-lg">
        Text START to check a message
      </a>
    );
  }
  return (
    <span aria-disabled="true" data-start className="btn w-full max-w-sm cursor-not-allowed bg-line text-lg text-muted">
      Text START (coming soon)
    </span>
  );
}
