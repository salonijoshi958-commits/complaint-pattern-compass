import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AiInsight } from "./ai.server";

export type { AiInsight };

export const analyzeComplaints = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ focus: z.string().max(200), complaints: z.array(z.string().max(1000)).min(1).max(80) }).parse(d),
  )
  .handler(async ({ data }): Promise<{ insight: AiInsight | null; error: string | null }> => {
    const { runAnalysis } = await import("./ai.server");
    try {
      return { insight: await runAnalysis(data.focus, data.complaints), error: null };
    } catch (e) {
      console.error("AI analysis failed", e);
      const name = e instanceof Error ? e.name : "";
      const msg =
        name === "PaymentRequiredError"
          ? "AI credits have run out. Add credits in your workspace to continue."
          : name === "RateLimitError"
            ? "Too many requests right now. Please try again in a minute."
            : "The AI analysis could not be completed. Please try again.";
      return { insight: null, error: msg };
    }
  });
