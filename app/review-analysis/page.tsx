"use client";

import Link from "next/link";
import { useState } from "react";

const SAMPLE_REVIEWS = `Spotify Community forum — "Discover Weekly constantly terrible":
"Discover Weekly keeps giving me the same genre that I'm already sick of. Hidden songs and artists are very likely to appear again next week."

Spotify Community forum — "Discover weekly is broken since ages":
"The algorithm used to be really good and cool for finding music I wouldn't have otherwise seen; now it doesn't do that at all. The playlists it curates for me are full of songs I already listen to or songs they want to push."

1-star Play Store review:
"I open Discover Weekly every Monday out of habit but it's the same four artists every single week. Might as well delete the feature."

Reddit r/spotify:
"Anyone else feel stuck in a bubble? It's like the algorithm decided who I am in 2021 and never let me grow past it."

App Store review:
"Cancelled my subscription. The recommendations used to feel magical, now it's just repeats of my own liked songs dressed up as new playlists."`;

type AnalysisResult = {
  themes: { theme: string; question: string; finding: string; quote: string }[];
  segments: { name: string; description: string }[];
  unmet_needs: string[];
};

export default function ReviewAnalysisPage() {
  const [reviewsText, setReviewsText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function analyze() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewsText }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ra-page">
      <div className="ra-wrap">
        <Link className="ra-back" href="/">
          ← Back
        </Link>
        <span className="ra-eyebrow">Review Discovery Engine</span>
        <h1>Paste reviews, get an instant analysis</h1>
        <p className="ra-sub">
          Paste real App Store, Play Store, Reddit, or forum text below and the
          engine extracts themes, user segments, and unmet needs in real time.
        </p>

        <div className="ra-panel">
          <textarea
            value={reviewsText}
            onChange={(e) => setReviewsText(e.target.value)}
            placeholder="Paste review text, forum posts, or social threads here…"
          />
          <div className="ra-actions">
            <button
              className="ra-btn primary"
              onClick={analyze}
              disabled={loading || !reviewsText.trim()}
            >
              {loading ? "Analyzing…" : "Analyze"}
            </button>
            <button
              className="ra-btn secondary"
              onClick={() => setReviewsText(SAMPLE_REVIEWS)}
              disabled={loading}
            >
              Load sample reviews
            </button>
          </div>
          {error && <p className="ra-error">{error}</p>}
        </div>

        {loading && <p className="ra-spinner">Analyzing reviews — this takes a few seconds…</p>}

        {result && (
          <>
            <h2 className="ra-section-title">Themes</h2>
            <div className="ra-theme-grid">
              {result.themes.map((t, i) => (
                <div className="ra-theme-card" key={i}>
                  <div className="q">{t.question}</div>
                  <h3>{t.theme}</h3>
                  <p className="finding">{t.finding}</p>
                  <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                </div>
              ))}
            </div>

            <h2 className="ra-section-title">Segments</h2>
            <div className="ra-segment-grid">
              {result.segments.map((s, i) => (
                <div className="ra-segment-card" key={i}>
                  <h4>{s.name}</h4>
                  <p>{s.description}</p>
                </div>
              ))}
            </div>

            <h2 className="ra-section-title">Unmet needs</h2>
            <div className="ra-needs">
              <ul>
                {result.unmet_needs.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
