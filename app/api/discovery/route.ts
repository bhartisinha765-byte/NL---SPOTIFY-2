import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const BUBBLE_DESCRIPTION = `Persona: Meera, 26. Last 90 days of listening, by play share:
- Arijit Singh — 38% (Bollywood Pop)
- Ed Sheeran — 22% (Mainstream Pop)
- Neha Kakkar — 14% (Bollywood Pop)
- Coldplay — 11% (Mainstream Pop)
She opens Discover Weekly every Monday, skips half the tracks, and still gets
the same four names on repeat.`;

const SYSTEM_PROMPT = `You are the reasoning engine behind "Discovery Copilot," a
feature for a music streaming app's Growth team. Your job is to recommend
tracks that break a specific listener's habitual pattern, based on an explicit
intent they type in natural language — something the app's default
collaborative-filtering algorithm cannot do, because it only reads implicit
signals (plays, skips, likes) and defaults to familiar artists/genres.

${BUBBLE_DESCRIPTION}

Given the listener's stated intent, recommend 3 real, well-known tracks
(with real artists) that:
- genuinely fit the stated intent
- sit meaningfully outside her current bubble (different genre or artist
  cluster than her top 4 above), unless the intent explicitly asks to stay
  close to something in her bubble
- would NOT plausibly be surfaced by a recommender trained only on her past
  plays

For each track, give a "score" (a short phrase like "89% outside your usual
pattern" — invent a plausible percentage, it's illustrative) and a one-
sentence "why" explaining the reasoning tied specifically to what she asked
for and how it relates to her existing taste. Do not recommend the four
artists listed in her bubble.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  const body = await request.json();
  const intent = (body?.intent ?? "").toString().trim();

  if (!intent) {
    return Response.json({ error: "intent is required." }, { status: 400 });
  }
  if (intent.length > 500) {
    return Response.json({ error: "Keep the intent under 500 characters." }, { status: 400 });
  }

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: intent }],
      output_config: {
        effort: "medium",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              tracks: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    artist: { type: "string" },
                    score: { type: "string" },
                    why: { type: "string" },
                  },
                  required: ["name", "artist", "score", "why"],
                  additionalProperties: false,
                },
              },
            },
            required: ["tracks"],
            additionalProperties: false,
          },
        },
      },
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return Response.json({ error: "No text response from model." }, { status: 502 });
    }

    const parsed = JSON.parse(textBlock.text);
    return Response.json(parsed);
  } catch (err) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
