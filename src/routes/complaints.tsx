import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Upload, Plus, Download, AlertTriangle, Loader2 } from "lucide-react";
import { useComplaints } from "@/lib/complaint-store";
import { CHANNELS, DEPARTMENTS, PRIORITIES, STATUSES, findSimilar, parseCsv, type ComplaintDraft, type Priority, type Status } from "@/lib/complaints";
import { PageHeader, Panel, Pill } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/complaints")({
  head: () => pageHead("Complaints", "Add complaints manually or upload a CSV, and browse all grievances."),
  component: ComplaintsPage,
});

const SAMPLE_CSV = `title,description,department,category,priority,customer,channel,date
App freezes on payment screen,The app freezes on the payment screen and the order is not placed,Technical Support,App crash,High,Divya Rao,Web Form,2026-11-28
Charged twice for order,I was charged twice for the same order and need a refund,Billing,Duplicate charge,High,Aarav Mehta,Email,2026-11-29`;

const selectCls = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";
const EMPTY_FORM = { title: "", description: "", department: DEPARTMENTS[0]!, category: "", priority: "Medium" as Priority, customer: "", channel: CHANNELS[0]! };

function ComplaintsPage() {
  const { complaints, add, update, isAdding, updatingId } = useComplaints();
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("All");
  const [status, setStatus] = useState("All");

  const live = form.title.length + form.description.length > 15 ? findSimilar(`${form.title} ${form.description}`, complaints, 0.35).slice(0, 3) : [];

  const filtered = useMemo(
    () =>
      complaints.filter(
        (c) =>
          (dept === "All" || c.department === dept) &&
          (status === "All" || c.status === status) &&
          `${c.id} ${c.title} ${c.description} ${c.customer} ${c.category}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [complaints, q, dept, status],
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Please add a title and description.");
      return;
    }
    const draft: ComplaintDraft = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim() || "General",
      customer: form.customer.trim() || "Anonymous",
      date: new Date().toISOString().slice(0, 10),
    };
    try {
      const [saved] = await add([draft]);
      if (!saved) throw new Error("The complaint could not be saved.");
      setForm({ ...EMPTY_FORM });
      toast.success(`Complaint ${saved.id} saved`, {
        description: live.length ? `${live.length} similar complaint(s) found. Dashboard totals are updated.` : "Dashboard totals are updated.",
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The complaint could not be saved.");
    }
  }

  async function saveRows(rows: ComplaintDraft[]) {
    if (!rows.length) {
      toast.error("No complete complaints found in that file.");
      return;
    }
    if (rows.length > 200) {
      toast.error("Please upload no more than 200 complaints at a time.");
      return;
    }
    try {
      const saved = await add(rows);
      toast.success(`${saved.length} complaints saved`, { description: "All analytics now include the imported complaints." });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The complaints could not be imported.");
    }
  }

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      toast.error("Please choose a CSV file smaller than 1 MB.");
      e.target.value = "";
      return;
    }
    try {
      const rows = parseCsv(await file.text());
      await saveRows(rows);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The CSV file could not be read.");
    } finally {
      e.target.value = "";
    }
  }

  async function handleStatus(id: string, nextStatus: Status) {
    try {
      const saved = await update(id, nextStatus);
      toast.success(`${saved.id} marked ${saved.status}`, { description: "Dashboard and department statistics are updated." });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The status could not be updated.");
    }
  }

  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(SAMPLE_CSV)}`;

  return (
    <>
      <PageHeader title="Complaints" description="Log new grievances manually or in bulk, and manage their status." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="New complaint" className="lg:col-span-2">
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Charged twice for subscription" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" required maxLength={3000} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue in detail" />
            </div>
            <div>
              <Label htmlFor="dept">Department</Label>
              <select id="dept" className={selectCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="cat">Category</Label>
              <Input id="cat" maxLength={100} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Duplicate charge" />
            </div>
            <div>
              <Label htmlFor="prio">Priority</Label>
              <select id="prio" className={selectCls} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
                {PRIORITIES.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="chan">Channel</Label>
              <select id="chan" className={selectCls} value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                {CHANNELS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="cust">Complainant name</Label>
              <Input id="cust" maxLength={120} value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="e.g. Priya Sharma" />
            </div>
            {live.length > 0 && (
              <div className="rounded-lg border border-accent/30 bg-secondary p-3 text-sm sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 font-medium text-accent"><AlertTriangle className="size-4" /> Possible duplicates detected</div>
                {live.map((s) => (
                  <div key={s.complaint.id} className="text-muted-foreground">
                    {s.complaint.id} · {s.complaint.title} — <span className="font-semibold text-foreground">{Math.round(s.score * 100)}% match</span>
                  </div>
                ))}
              </div>
            )}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={isAdding} className="bg-brand text-primary-foreground hover:opacity-90">
                {isAdding ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                {isAdding ? "Saving…" : "Add complaint"}
              </Button>
            </div>
          </form>
        </Panel>
        <Panel title="Bulk upload (CSV)">
          <p className="mb-4 text-sm text-muted-foreground">Columns: title, description, department, category, priority, customer, channel, date.</p>
          <label className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center text-sm hover:border-accent ${isAdding ? "pointer-events-none opacity-60" : ""}`}>
            <Upload className="size-6 text-accent" />
            <span className="font-medium">Choose a CSV file</span>
            <input type="file" accept=".csv,text/csv" className="sr-only" disabled={isAdding} onChange={upload} />
          </label>
          <div className="mt-4 flex flex-col gap-2">
            <Button variant="outline" disabled={isAdding} onClick={() => void saveRows(parseCsv(SAMPLE_CSV))}>Import demo CSV</Button>
            <a href={csvHref} download="complaints-template.csv" className="inline-flex items-center justify-center gap-2 text-sm text-accent hover:underline"><Download className="size-4" /> Download template</a>
          </div>
        </Panel>
      </div>

      <Panel className="mt-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Input placeholder="Search complaints…" value={q} onChange={(e) => setQ(e.target.value)} className="sm:max-w-xs" />
          <select aria-label="Filter by department" className={`${selectCls} sm:w-48`} value={dept} onChange={(e) => setDept(e.target.value)}>
            <option>All</option>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Filter by status" className={`${selectCls} sm:w-40`} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            {STATUSES.map((d) => <option key={d}>{d}</option>)}
          </select>
          <span className="self-center text-sm text-muted-foreground sm:ml-auto">{filtered.length} complaints</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="text-left text-xs uppercase text-muted-foreground">
              <tr className="border-b"><th className="py-2 pr-3">ID</th><th className="pr-3">Complaint</th><th className="pr-3">Department</th><th className="pr-3">Priority</th><th className="pr-3">Status</th><th className="pr-3">Date</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.slice(0, 100).map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="py-3 pr-3 font-mono text-xs">{c.id}</td>
                  <td className="pr-3">
                    <div className="flex items-center gap-2 font-medium">{c.title}{c.isSample && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-secondary-foreground">Sample</span>}</div>
                    <div className="text-xs text-muted-foreground">{c.customer} · {c.category}</div>
                  </td>
                  <td className="pr-3">{c.department}</td>
                  <td className="pr-3"><Pill value={c.priority} /></td>
                  <td className="pr-3">
                    <select aria-label={`Status of ${c.id}`} disabled={updatingId === c.id} className="rounded-md border border-input bg-background px-2 py-1 text-xs disabled:opacity-60" value={c.status} onChange={(e) => void handleStatus(c.id, e.target.value as Status)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="whitespace-nowrap pr-3">{c.date}</td>
                  <td><Link to="/similar" search={{ id: c.id }} className="text-xs font-medium text-accent hover:underline">Similar</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
