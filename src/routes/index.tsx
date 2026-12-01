import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CheckCircle2, FileText, Repeat, ArrowRight } from "lucide-react";
import { useComplaints } from "@/lib/complaint-store";
import { countBy, findPatterns, findRepeats } from "@/lib/complaints";
import { PageHeader, Panel, Pill, StatCard } from "@/components/AppShell";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () => pageHead("Dashboard", "Complaint statistics, recurring patterns and repeat complaints at a glance."),
  component: Dashboard,
});

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Dashboard() {
  const { complaints } = useComplaints();
  const open = complaints.filter((c) => c.status !== "Resolved").length;
  const resolved = complaints.length - open;
  const repeats = findRepeats(complaints);
  const repeatCount = repeats.reduce((s, g) => s + g.complaints.length, 0);
  const patterns = findPatterns(complaints).slice(0, 5);
  const byDept = countBy(complaints, (c) => c.department).sort((a, b) => b.value - a.value);
  const byPriority = countBy(complaints, (c) => c.priority);
  const trend = countBy(complaints, (c) => c.date.slice(0, 7))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((d) => ({ month: MONTHS[Number(d.name.slice(5)) - 1] ?? d.name, value: d.value }));

  return (
    <>
      <PageHeader title="Complaint Dashboard" description="Live overview of all grievances, trends and hotspots." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total complaints" value={complaints.length} hint="Across all departments" icon={FileText} />
        <StatCard label="Open / in progress" value={open} hint={`${Math.round((open / Math.max(complaints.length, 1)) * 100)}% of total`} icon={AlertTriangle} />
        <StatCard label="Resolved" value={resolved} hint={`${Math.round((resolved / Math.max(complaints.length, 1)) * 100)}% resolution rate`} icon={CheckCircle2} />
        <StatCard label="Repeat complaints" value={repeatCount} hint={`${repeats.length} customers affected`} icon={Repeat} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Monthly trend" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="value" name="Complaints" stroke="var(--chart-2)" strokeWidth={3} dot={{ fill: "var(--chart-1)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="By priority">
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byPriority} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                  {byPriority.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            {byPriority.map((p, i) => (
              <span key={p.name} className="flex items-center gap-1">
                <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {p.name} ({p.value})
              </span>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Complaints by department">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={byDept} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis type="number" fontSize={12} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={110} fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" name="Complaints" fill="var(--chart-1)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Top recurring patterns">
          <ul className="divide-y">
            {patterns.map((p) => (
              <li key={p.category} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0">
                  <div className="truncate font-medium">{p.category}</div>
                  <div className="text-xs text-muted-foreground">{p.department} · {p.open} unresolved</div>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-accent">{p.count}×</span>
              </li>
            ))}
          </ul>
          <Link to="/root-cause" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            Find root causes with AI <ArrowRight className="size-4" />
          </Link>
        </Panel>
      </div>

      <Panel title="Latest complaints" className="mt-6">
        <div className="divide-y">
          {complaints.slice(0, 6).map((c) => (
            <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2"><span className="truncate font-medium">{c.title}</span>{c.isSample && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">Sample</span>}</div>
                <div className="text-xs text-muted-foreground">{c.id} · {c.department} · {c.customer} · {c.date}</div>
              </div>
              <Pill value={c.priority} />
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
