import { generateResponse } from "@lovable.dev/ai-gateway";

export interface AiInsight {
  summary: string;
  rootCauses: { cause: string; evidence: string; confidence: "Low" | "Medium" | "High" }[];
  recommendations: { title: string; action: string; owner: string; impact: "Low" | "Medium" | "High" }[];
}

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "rootCauses", "recommendations"],
  properties: {
    summary: { type: "string" },
    rootCauses: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["cause", "evidence", "confidence"],
        properties: {
          cause: { type: "string" },
          evidence: { type: "string" },
          confidence: { type: "string", enum: ["Low", "Medium", "High"] },
        },
      },
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "action", "owner", "impact"],
        properties: {
          title: { type: "string" },
          action: { type: "string" },
          owner: { type: "string" },
          impact: { type: "string", enum: ["Low", "Medium", "High"] },
        },
      },
    },
  },
} as const;

export async function runAnalysis(focus: string, complaints: string[]): Promise<AiInsight> {
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions:
      "You are a grievance analyst. Given customer/employee complaints, identify recurring patterns, the most likely underlying root causes (process, system, people, policy), and concrete prevention recommendations that stop repeat complaints. Be specific and practical. Give 3-5 root causes and 4-6 recommendations. Keep each cause and recommendation title under 10 words, evidence and actions to 2 sentences, and the summary to 3 sentences.",
    input: `Focus: ${focus}\n\nComplaints:\n${complaints.map((c, i) => `${i + 1}. ${c}`).join("\n")}`,
    text: { format: { type: "json_schema", name: "grievance_insight", schema, strict: true } },
  });
  let text = "";
  for (const item of res.output ?? []) {
    if (item.type === "message") {
      for (const part of item.content) if (part.type === "output_text") text += part.text;
    }
  }
  return JSON.parse(text) as AiInsight;
}
