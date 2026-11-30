import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useComplaints } from "@/lib/complaint-store";
import { complaintText, findSimilar } from "@/lib/complaints";
import { PageHeader, Panel, Pill } from "@/components/AppShell";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/similar")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  head: () => pageHead("Similar Complaints", "Detect duplicate and similar complaints using text similarity."),
  component: SimilarPage,
});

function SimilarPage() {
  const { complaints } = useComplaints();
  const { id } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = complaints.find((c) => c.id === id);
  const [text, setText] = useState("");
  const [threshold, setThreshold] = useState(30);
  const query = selected ? complaintText(selected) : text;
  const results = query.trim().length > 5 ? findSimilar(query, complaints, threshold / 100, selected?.id) : [];

  return (
    <>
      <PageHeader title="Similar Complaint Detection" description="Find complaints that describe the same problem, even with different wording." />
      <Panel>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="pick">Pick an existing complaint</Label>
            <select id="pick" className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={id ?? ""} onChange={(e) => navigate({ to: ".", search: e.target.value ? { id: e.target.value } : {} })}>
              <option value="">— or type text instead —</option>
              {complaints.map((c) => <option key={c.id} value={c.id}>{c.id} · {c.title}</option>)}
            </select>
            <Label htmlFor="thr" className="mt-4 block">Match threshold: {threshold}%</Label>
            <input id="thr" type="range" min={10} max={90} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-2 w-full accent-[var(--accent)]" />
          </div>
          <div>
            <Label htmlFor="free">Or paste complaint text</Label>
            <Textarea id="free" rows={4} disabled={!!selected} value={selected ? complaintText(selected) : text} onChange={(e) => setText(e.target.value)} placeholder="e.g. My card was charged two times for the plan" className="mt-1" />
          </div>
        </div>
      </Panel>
      <Panel title={`${results.length} similar complaints`} className="mt-6">
        {results.length === 0 ? (
          <p className="text-sm text-muted-foreground">Select a complaint or type some text to see matches.</p>
        ) : (
          <div className="space-y-3">
            {results.map(({ complaint: c, score }) => (
              <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-lg border p-4">
                <div className="min-w-0">
                  <div className="font-medium">{c.title}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span>{c.id}</span>·<span>{c.department}</span>·<span>{c.customer}</span>·<span>{c.date}</span><Pill value={c.status} />
                  </div>
                </div>
                <div className="w-20 text-right">
                  <div className="text-2xl font-bold text-accent">{Math.round(score * 100)}%</div>
                  <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-brand" style={{ width: `${score * 100}%` }} /></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
