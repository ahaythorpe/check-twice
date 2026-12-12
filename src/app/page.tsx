// The button only appears once the real Linq number is set (LINQ_PHONE_E164),
// so nobody can accidentally text a placeholder number from their own phone or Mac.
const LINQ_NUMBER = process.env.LINQ_PHONE_E164?.trim();
const SMS_LINK = LINQ_NUMBER && /^\+\d{8,15}$/.test(LINQ_NUMBER) ? `sms:${LINQ_NUMBER}?&body=START` : undefined;

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-5xl font-bold">Check Twice</h1>
      <p className="text-xl">Don&apos;t click it. Text it.</p>
      {SMS_LINK ? (
        <a href={SMS_LINK} className="rounded-full bg-red-600 px-8 py-4 text-lg font-semibold text-white hover:bg-red-700">
          Text START to check a message
        </a>
      ) : (
        <span aria-disabled="true" className="cursor-not-allowed rounded-full bg-gray-400 px-8 py-4 text-lg font-semibold text-white">
          Text START to check a message (number coming soon)
        </span>
      )}
      <p className="text-sm opacity-70">No login. Paste nothing here, just text us.</p>
    </main>
  );
}
