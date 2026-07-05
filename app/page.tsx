import Link from "next/link";

export default function Home() {
  return (
    <main className="landing">
      <div className="landing-card">
        <h1>Discovery Tools — Spotify Growth</h1>
        <p className="sub">
          Two AI-native tools built to reduce repetitive listening: a review analysis
          engine and a conversational discovery agent.
        </p>
        <div className="links">
          <Link className="link-card" href="/review-analysis">
            <span className="eyebrow">01</span>
            <h2>Review Discovery Engine</h2>
            <p>Paste real reviews and extract themes, segments, and unmet needs in real time.</p>
          </Link>
          <Link className="link-card" href="/discovery">
            <span className="eyebrow">02</span>
            <h2>Discovery Copilot</h2>
            <p>State a discovery intent in plain language and get reasoned recommendations.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
