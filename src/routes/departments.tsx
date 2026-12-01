import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useComplaints } from "@/lib/complaint-store";
import { DEPARTMENTS, findPatterns, findRepeats } from "@/lib/complaints";
import { PageHeader, Panel } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/departments")({
  head: () => pageHead("Department Analytics", "Compare complaint volume, resolution and repeats across departments."),
  component: DepartmentsPage,
});

function DepartmentsPage() {
  const { complaints } = useComplaints();
  const repeats = findRepeats(complaints);
  const rows = DEPARTMENTS.map((d) => {
    const list = complaints.filter((c) => c.department === d);
    const resolved = list.filter((c) => c.status === "Resolved").length;
    return {
      name: d,
      total: list.length,
      Open: list.filter((c) => c.status === "Open").length,
      "In Progress": list.filter((c) => c.status === "In Progress").length,
      Resolved: resolved,
      rate: list.length ? Math.round((resolved / list.length) * 100) : 0,
      critical: list.filter((c) => c.priority === "Critical" || c.priority === "High").length,
      repeats: repeats.filter((g) => g.department === d).reduce((s, g) => s + g.complaints.length, 0),
      top: findPatterns(list)[0]?.category ?? "—",
    };
  }).sort((a, b) => b.total - a.total);

  return (
    <>
      <PageHeader title="Department-wise Analytics" description="Where complaints come from and how well each team resolves them." />
      <Panel title="Status by department">
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={11} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Open" stackId="a" fill="var(--chart-1)" />
              <Bar dataKey="In Progress" stackId="a" fill="var(--chart-2)" />
              <Bar dataKey="Resolved" stackId="a" fill="var(--chart-5)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const categoryGroups = findPatterns(complaints.filter((c) => c.department === r.name));
          return (
          <div key={r.name} className="rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{r.name}</h3>
              <span className="text-2xl font-bold text-primary">{r.total}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-brand" style={{ width: `${r.rate}%` }} /></div>
            <div className="mt-1 text-xs text-muted-foreground">{r.rate}% resolved</div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-secondary p-2"><dt className="text-muted-foreground">High+</dt><dd className="text-base font-semibold">{r.critical}</dd></div>
              <div className="rounded-lg bg-secondary p-2"><dt className="text-muted-foreground">Repeats</dt><dd className="text-base font-semibold text-accent">{r.repeats}</dd></div>
              <div className="rounded-lg bg-secondary p-2"><dt className="text-muted-foreground">Open</dt><dd className="text-base font-semibold">{r.Open}</dd></div>
            </dl>
            <div className="mt-3 text-xs text-muted-foreground">Top issue: <span className="font-medium text-foreground">{r.top}</span></div>
            <div className="mt-4 border-t pt-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground">Categories in this department</div>
              <div className="flex flex-wrap gap-2">
                {categoryGroups.map((g) => (
                  <span key={g.category} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                    {g.category} <strong>{g.count}</strong>
                  </span>
                ))}
                {!categoryGroups.length && <span className="text-xs text-muted-foreground">No complaints yet</span>}
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </>
  );
}
