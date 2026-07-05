"use client";

import Link from "next/link";
import { useState } from "react";

const BUBBLE = [
  { name: "Arijit Singh", pct: 38 },
  { name: "Ed Sheeran", pct: 22 },
  { name: "Neha Kakkar", pct: 14 },
  { name: "Coldplay", pct: 11 },
];

const OLD_TRACKS = [
  { name: "Kesariya", artist: "Arijit Singh", meta: "same artist cluster" },
  { name: "Perfect", artist: "Ed Sheeran", meta: "played 41x this month" },
  { name: "Sun Saathiya", artist: "Neha Kakkar", meta: "same artist cluster" },
];

const QUICK_INTENTS = [
  "Something new but still chill",
  "No more Bollywood — surprise me",
  "High energy, not my usual workout mix",
  "Sad songs, not the same 5",
];

type Track = { name: string; artist: string; score: string; why: string };

export default function DiscoveryPage() {
  const [intent, setIntent] = useState("");
  const [echo, setEcho] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Track[] | null>(null);

  async function ask(text: string) {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setTracks(null);
    setEcho(text);
    try {
      const res = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }
      setTracks(data.tracks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dc-page">
      <div className="dc-wrap">
        <Link className="dc-back" href="/">
          ← Back
        </Link>
        <span className="dc-eyebrow">Discovery Copilot</span>
        <h1>Ask for the music your algorithm would never guess</h1>
        <p className="dc-sub">
          Type your own intent or pick a quick example — every recommendation and
          explanation below is generated in real time based on what you ask for.
        </p>

        <div className="dc-grid">
          <div className="dc-panel">
            <h2>Your listening bubble</h2>
            <p className="hint">Last 90 days, by play share</p>
            {BUBBLE.map((b) => (
              <div className="dc-bubble-item" key={b.name}>
                <div className="dc-bubble-row">
                  <span className="dc-bubble-name">{b.name}</span>
                  <span className="dc-bubble-pct">{b.pct}%</span>
                </div>
                <div className="dc-bar-track">
                  <div className="dc-bar-fill" style={{ width: `${b.pct * 2}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="dc-panel">
            <h2>Discovery Copilot</h2>
            <p className="hint">Tell it what you&apos;re after — mood, exclusion, activity, whatever&apos;s on your mind.</p>
            <div className="dc-chips">
              {QUICK_INTENTS.map((q) => (
                <button key={q} className="dc-chip" onClick={() => ask(q)} disabled={loading}>
                  {q}
                </button>
              ))}
            </div>
            <div className="dc-input-row">
              <input
                type="text"
                value={intent}
                onChange={(e) => setIntent(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask(intent)}
                placeholder='Or type your own — e.g. "something moody for a rainy evening"'
              />
              <button className="dc-ask-btn" onClick={() => ask(intent)} disabled={loading || !intent.trim()}>
                {loading ? "Thinking…" : "Ask"}
              </button>
            </div>

            {error && <p className="dc-error">{error}</p>}

            {echo && !error && (
              <div className="dc-echo">
                You asked: <b>{echo}</b>
              </div>
            )}

            {loading && <p className="ra-spinner">Finding recommendations…</p>}

            {tracks && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, color: "var(--muted)", marginBottom: 10 }}>
                    WHAT DISCOVER WEEKLY GIVES YOU
                  </div>
                  {OLD_TRACKS.map((t, i) => (
                    <div className="dc-track-card" key={i} style={{ opacity: 0.7 }}>
                      <div className="dc-track-name">{t.name}</div>
                      <div className="dc-track-artist">{t.artist}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)", fontFamily: "ui-monospace, monospace" }}>{t.meta}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, color: "var(--accent)", marginBottom: 10 }}>
                    WHAT THE COPILOT FOUND
                  </div>
                  {tracks.map((t, i) => (
                    <div className="dc-track-card" key={i}>
                      <span className="dc-score-tag">{t.score}</span>
                      <div className="dc-track-name">{t.name}</div>
                      <div className="dc-track-artist">{t.artist}</div>
                      <div className="dc-why-line">{t.why}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
