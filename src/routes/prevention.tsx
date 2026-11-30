import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useComplaints } from "@/lib/complaint-store";
import { DEPARTMENTS, findRepeats } from "@/lib/complaints";
import { PageHeader, Panel } from "@/components/AppShell";
import { InsightView, RunButton, useAiAnalysis } from "@/components/AiInsightPanel";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/prevention")({
  head: () => pageHead("Prevention Plan", "AI-generated recommendations to prevent repeat complaints."),
  component: PreventionPage,
});

function PreventionPage() {
  const { complaints } = useComplaints();
  const [scope, setScope] = useState("Repeat complaints only");
  const ai = useAiAnalysis();
  const repeatList = findRepeats(complaints).flatMap((g) => g.complaints);
  const subset =
    scope === "Repeat complaints only" ? repeatList : scope === "All complaints" ? complaints : complaints.filter((c) => c.department === scope);

  return (
    <>
      <PageHeader
        title="AI Prevention Recommendations"
        description="Actionable steps that stop the same complaints from coming back."
        action={<RunButton label="Generate prevention plan" pending={ai.isPending} onClick={() => ai.mutate({ focus: `Prevention plan to stop repeat complaints (${scope})`, complaints: subset })} />}
      />
      <Panel className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="scope" className="text-sm font-medium">Base the plan on</label>
          <select id="scope" className="h-9 rounded-md border border-input bg-background px-3 text-sm sm:w-64" value={scope} onChange={(e) => { setScope(e.target.value); ai.reset(); }}>
            <option>Repeat complaints only</option>
            <option>All complaints</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <span className="text-sm text-muted-foreground">{subset.length} complaints will be analysed</span>
        </div>
      </Panel>
      <InsightView insight={ai.data} error={ai.error} pending={ai.isPending} show="both" />
    </>
  );
}
