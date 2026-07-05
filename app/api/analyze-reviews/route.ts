import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a product research analyst. You will be given a batch of raw
user feedback (app reviews, forum posts, social threads) about a music
streaming product's recommendation and discovery features.

Analyze the batch and answer these questions, grounded only in what the
text actually says (do not invent statistics or quotes that are not
present):
1. Why do users struggle to discover new music?
2. What are the most common frustrations with recommendations?
3. What listening behaviors are users trying to achieve?
4. What causes users to repeatedly listen to the same content?
5. Which user segments experience different discovery challenges?
6. What unmet needs emerge consistently across the reviews?

Return 3-6 themes, 2-4 segments, and 3-6 unmet needs. Each theme must cite
a real verbatim quote or close paraphrase drawn from the input text.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  const body = await request.json();
  const reviewsText = (body?.reviewsText ?? "").toString().trim();

  if (!reviewsText) {
    return Response.json({ error: "reviewsText is required." }, { status: 400 });
  }
  if (reviewsText.length > 20000) {
    return Response.json(
      { error: "Please paste under ~20,000 characters of review text." },
      { status: 400 },
    );
  }

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: reviewsText }],
      output_config: {
        effort: "medium",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              themes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    theme: { type: "string", description: "Short theme name" },
                    question: {
                      type: "string",
                      description: "Which of the 6 research questions this addresses",
                    },
                    finding: { type: "string" },
                    quote: { type: "string" },
                  },
                  required: ["theme", "question", "finding", "quote"],
                  additionalProperties: false,
                },
              },
              segments: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["name", "description"],
                  additionalProperties: false,
                },
              },
              unmet_needs: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["themes", "segments", "unmet_needs"],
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
