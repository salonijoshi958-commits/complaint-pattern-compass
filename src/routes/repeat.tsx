import { createFileRoute } from "@tanstack/react-router";
import { Repeat, Users, AlertTriangle } from "lucide-react";
import { useComplaints } from "@/lib/complaint-store";
import { findRepeats } from "@/lib/complaints";
import { PageHeader, Panel, Pill, StatCard } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/repeat")({
  head: () => pageHead("Repeat Complaint Tracking", "Track customers who raise the same issue more than once."),
  component: RepeatPage,
});

function RepeatPage() {
  const { complaints } = useComplaints();
  const groups = findRepeats(complaints);
  const total = groups.reduce((s, g) => s + g.complaints.length, 0);
  const stillOpen = groups.filter((g) => g.complaints.some((c) => c.status !== "Resolved")).length;

  return (
    <>
      <PageHeader title="Repeat Complaint Tracking" description="The same person raising the same issue again means the first fix didn't hold." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Repeat cases" value={groups.length} icon={Repeat} hint="Customer + issue pairs" />
        <StatCard label="Complaints involved" value={total} icon={Users} hint={`${Math.round((total / Math.max(complaints.length, 1)) * 100)}% of all complaints`} />
        <StatCard label="Still unresolved" value={stillOpen} icon={AlertTriangle} hint="Cases with an open complaint" />
      </div>
      <Panel title="Repeat cases" className="mt-6">
        <div className="space-y-4">
          {groups.map((g) => (
            <div key={`${g.customer}-${g.category}`} className="rounded-lg border p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <div className="font-semibold">{g.customer}</div>
                  <div className="text-sm text-muted-foreground">{g.category} · {g.department}</div>
                </div>
                <span className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-primary-foreground">{g.complaints.length}× repeated</span>
              </div>
              <ol className="mt-3 space-y-2 border-l-2 border-accent/40 pl-4">
                {[...g.complaints].sort((a, b) => a.date.localeCompare(b.date)).map((c) => (
                  <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm">
                    <span className="min-w-0 truncate"><span className="text-muted-foreground">{c.date}</span> · {c.id} · {c.title}</span>
                    <Pill value={c.status} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
