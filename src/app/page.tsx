// Placeholder number: swap for the real Linq number before launch.
const SMS_LINK = "sms:+15550101234?&body=START";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-5xl font-bold">Check Twice</h1>
      <p className="text-xl">Don&apos;t click it. Text it.</p>
      <a
        href={SMS_LINK}
        className="rounded-full bg-red-600 px-8 py-4 text-lg font-semibold text-white hover:bg-red-700"
      >
        Text START to check a message
      </a>
      <p className="text-sm opacity-70">No login. Paste nothing here, just text us.</p>
    </main>
  );
}
