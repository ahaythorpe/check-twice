"use client";
// "Try it here": paste a message or pick a sample, see the same verdict the
// iMessage line would give. Calls POST /api/brain; nothing is sent anywhere else.
import { useState } from "react";
import type { CheckResult } from "@/lib/brain";
import { SAMPLE_SCAMS } from "@/lib/samples";
import { VerdictCard } from "./VerdictCard";

export function TryIt() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(message: string) {
    if (!message.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/brain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setResult(data);
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="try-heading" className="card flex w-full max-w-xl flex-col gap-3 text-left">
      <h2 id="try-heading" className="display text-2xl font-semibold">
        Try it here
      </h2>
      <p className="text-sm text-muted">On Android or a laptop? Paste a message. We never open links.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Sample scams">
        {SAMPLE_SCAMS.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setText(s.text);
              check(s.text);
            }}
            className="min-h-11 rounded-full border border-line bg-white px-3.5 text-sm hover:border-evergreen"
          >
            {s.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check(text);
        }}
        className="flex flex-col gap-2"
      >
        <label htmlFor="msg" className="sr-only">
          Message to check
        </label>
        <textarea
          id="msg"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Paste the weird message here"
          className="w-full rounded-2xl border border-line bg-white p-3 text-[16px]"
        />
        <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary self-start disabled:opacity-50">
          {busy ? "Checking…" : "Check it twice"}
        </button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-naughty">
          {error}
        </p>
      )}
      {result && <VerdictCard result={result} />}
    </section>
  );
}
