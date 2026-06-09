import OpenAI from "openai";
import { z } from "zod";

export type AiProvider = "openai";

export type GenerateJsonInput<TSchema extends z.ZodTypeAny> = {
  provider?: AiProvider;
  model?: string;
  system: string;
  prompt: string;
  schema: TSchema;
};

export type GenerateJsonOutput<T> = {
  data: T;
  provider: AiProvider;
  model: string;
  confidenceScore: number;
  rawText: string;
};

export async function generateJson<TSchema extends z.ZodTypeAny>(
  input: GenerateJsonInput<TSchema>,
): Promise<GenerateJsonOutput<z.infer<TSchema>>> {
  const provider = input.provider ?? "openai";
  const model = input.model ?? "gpt-4.1-mini";

  if (provider !== "openai") {
    throw new Error(`Unsupported AI provider: ${provider}`);
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for AI generation.");
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          input.system +
          "\nReturn strict JSON only. Include a numeric confidenceScore from 0 to 100 when appropriate.",
      },
      { role: "user", content: input.prompt },
    ],
  });

  const rawText = completion.choices[0]?.message.content ?? "{}";
  const parsed = JSON.parse(rawText) as unknown;
  const data = input.schema.parse(parsed);

  const confidenceScore =
    typeof (data as { confidenceScore?: unknown }).confidenceScore === "number"
      ? ((data as { confidenceScore: number }).confidenceScore)
      : 50;

  return { data, provider, model, confidenceScore, rawText };
}
