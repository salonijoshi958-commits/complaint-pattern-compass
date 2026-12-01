import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2, AlertTriangle, Target, Lightbulb } from "lucide-react";
import { analyzeComplaints, type AiInsight } from "@/lib/ai.functions";
import { complaintText, type Complaint } from "@/lib/complaints";
import { Button } from "@/components/ui/button";
import { Pill } from "./AppShell";

export function useAiAnalysis() {
  const fn = useServerFn(analyzeComplaints);
  return useMutation({
    mutationFn: async ({ focus, complaints }: { focus: string; complaints: Complaint[] }) => {
      const res = await fn({
        data: {
          focus,
          complaints: complaints.slice(0, 60).map((c) => `[${c.department} / ${c.category} / ${c.priority}] ${complaintText(c)}`),
        },
      });
      if (res.error || !res.insight) throw new Error(res.error ?? "No result");
      return res.insight;
    },
  });
}

export function RunButton({ pending, onClick, label = "Run AI analysis" }: { pending: boolean; onClick: () => void; label?: string }) {
  return (
    <Button onClick={onClick} disabled={pending} className="bg-brand text-primary-foreground hover:opacity-90">
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
      {pending ? "Analysing…" : label}
    </Button>
  );
}

export function InsightView({ insight, error, pending, show }: { insight: AiInsight | undefined; error: Error | null; pending: boolean; show: "causes" | "recs" | "both" }) {
  if (error)
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        <AlertTriangle className="size-4 shrink-0" /> {error.message}
      </div>
    );
  if (pending)
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed p-8 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-accent" /> AI is reading the complaints and looking for patterns…
      </div>
    );
  if (!insight)
    return (
      <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        No sample AI results are shown. Choose a scope and press the button to generate live AI insights from the current complaints.
      </div>
    );
  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-brand p-5 text-primary-foreground">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide opacity-80">
          <Sparkles className="size-3.5" /> Live AI-generated summary · Not a sample result
        </div>
        <p className="text-sm leading-relaxed">{insight.summary}</p>
      </div>
      {show !== "recs" && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><Target className="size-4 text-accent" /> Likely root causes</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {insight.rootCauses.map((r, i) => (
              <div key={i} className="rounded-lg border bg-card p-4">
                <Pill value={`${r.confidence} confidence`} />
                <div className="mt-2 font-medium">{r.cause}</div>
                <p className="mt-2 text-sm text-muted-foreground">{r.evidence}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {show !== "causes" && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><Lightbulb className="size-4 text-accent" /> Prevention recommendations</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {insight.recommendations.map((r, i) => (
              <div key={i} className="rounded-lg border bg-card p-4">
                <Pill value={`${r.impact} impact`} />
                <div className="mt-2 font-medium">{i + 1}. {r.title}</div>
                <p className="mt-2 text-sm text-muted-foreground">{r.action}</p>
                <div className="mt-2 text-xs text-accent">Owner: {r.owner}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
