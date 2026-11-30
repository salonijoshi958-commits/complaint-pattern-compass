import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useComplaints } from "@/lib/complaint-store";
import { DEPARTMENTS, findPatterns } from "@/lib/complaints";
import { PageHeader, Panel } from "@/components/AppShell";
import { InsightView, RunButton, useAiAnalysis } from "@/components/AiInsightPanel";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/root-cause")({
  head: () => pageHead("Root-Cause Analysis", "AI identifies recurring patterns and the likely root causes behind complaints."),
  component: RootCausePage,
});

function RootCausePage() {
  const { complaints } = useComplaints();
  const [scope, setScope] = useState("All departments");
  const ai = useAiAnalysis();
  const subset = scope === "All departments" ? complaints : complaints.filter((c) => c.department === scope);
  const patterns = findPatterns(subset);
  const max = patterns[0]?.count ?? 1;

  return (
    <>
      <PageHeader
        title="Root-Cause Analysis"
        description="Spot recurring patterns, then let AI explain why they keep happening."
        action={<RunButton pending={ai.isPending} onClick={() => ai.mutate({ focus: `Root causes for ${scope}`, complaints: subset })} />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Scope & patterns">
          <select aria-label="Scope" className="mb-4 h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={scope} onChange={(e) => { setScope(e.target.value); ai.reset(); }}>
            <option>All departments</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <div className="text-xs text-muted-foreground">{subset.length} complaints in scope</div>
          <ul className="mt-3 space-y-3">
            {patterns.map((p) => (
              <li key={p.category}>
                <div className="flex justify-between text-sm"><span className="truncate">{p.category}</span><span className="font-semibold">{p.count}</span></div>
                <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-brand" style={{ width: `${(p.count / max) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="lg:col-span-2">
          <InsightView insight={ai.data} error={ai.error} pending={ai.isPending} show="causes" />
        </div>
      </div>
    </>
  );
}
