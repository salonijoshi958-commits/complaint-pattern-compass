export type Priority = "Low" | "Medium" | "High" | "Critical";
export type Status = "Open" | "In Progress" | "Resolved";

export interface Complaint {
  id: string;
  title: string;
  description: string;
  department: string;
  category: string;
  priority: Priority;
  status: Status;
  customer: string;
  channel: string;
  date: string; // YYYY-MM-DD
  isSample?: boolean;
  updatedAt?: string;
}

export type ComplaintDraft = Omit<Complaint, "id" | "status" | "isSample" | "updatedAt">;

export const DEPARTMENTS = [
  "Billing",
  "Customer Service",
  "Technical Support",
  "Delivery",
  "Product Quality",
  "Human Resources",
];
export const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];
export const STATUSES: Status[] = ["Open", "In Progress", "Resolved"];
export const CHANNELS = ["Email", "Phone", "Web Form", "Social Media", "In Person"];

const templates: Array<Omit<Complaint, "id" | "customer" | "date" | "status" | "channel">> = [
  { title: "Charged twice for monthly plan", description: "I was charged twice for my monthly subscription this billing cycle and no refund has been issued.", department: "Billing", category: "Duplicate charge", priority: "High" },
  { title: "Double charge on subscription", description: "My card shows a duplicate charge for the subscription renewal. Please refund the extra payment.", department: "Billing", category: "Duplicate charge", priority: "High" },
  { title: "Invoice amount incorrect", description: "The invoice amount does not match the price quoted at signup. Extra fees were added without notice.", department: "Billing", category: "Incorrect invoice", priority: "Medium" },
  { title: "Hidden fees on invoice", description: "Unexplained extra fees appear on my invoice that were never mentioned when I signed up.", department: "Billing", category: "Incorrect invoice", priority: "Medium" },
  { title: "Long wait time on support line", description: "I waited over 45 minutes on the phone support line before anyone answered my call.", department: "Customer Service", category: "Wait time", priority: "Medium" },
  { title: "Phone support hold too long", description: "Hold time on the support phone line was more than an hour, call was dropped twice.", department: "Customer Service", category: "Wait time", priority: "High" },
  { title: "Rude support agent", description: "The agent was rude and dismissive and hung up before resolving my issue.", department: "Customer Service", category: "Staff behaviour", priority: "Medium" },
  { title: "App crashes on login", description: "The mobile app crashes every time I try to login after the latest update.", department: "Technical Support", category: "App crash", priority: "Critical" },
  { title: "Mobile app crash after update", description: "Since the latest update the mobile app crashes on startup and I cannot login.", department: "Technical Support", category: "App crash", priority: "Critical" },
  { title: "Password reset email not received", description: "I requested a password reset several times but the reset email never arrives.", department: "Technical Support", category: "Account access", priority: "High" },
  { title: "Cannot reset password", description: "Password reset link email is not received, locked out of my account for days.", department: "Technical Support", category: "Account access", priority: "High" },
  { title: "Package delivered late", description: "My package was delivered a week late with no tracking updates from the courier.", department: "Delivery", category: "Late delivery", priority: "Medium" },
  { title: "Delivery delayed without notice", description: "Delivery was delayed by five days and tracking showed no updates. Nobody informed me.", department: "Delivery", category: "Late delivery", priority: "Medium" },
  { title: "Parcel arrived damaged", description: "The parcel arrived damaged, the box was crushed and the product inside was broken.", department: "Delivery", category: "Damaged package", priority: "High" },
  { title: "Product stopped working", description: "The product stopped working after two weeks of normal use. The battery does not charge.", department: "Product Quality", category: "Defect", priority: "High" },
  { title: "Battery not charging", description: "Battery does not charge anymore after a few weeks of use, product is defective.", department: "Product Quality", category: "Defect", priority: "High" },
  { title: "Wrong size received", description: "I received the wrong size item compared to what I ordered.", department: "Product Quality", category: "Wrong item", priority: "Low" },
  { title: "Salary credited late", description: "My salary was credited late again this month without any communication from payroll.", department: "Human Resources", category: "Payroll", priority: "High" },
  { title: "Payroll delay again", description: "Payroll delay for the second month, salary credited late and no explanation given.", department: "Human Resources", category: "Payroll", priority: "High" },
  { title: "Leave request not approved", description: "My leave request has been pending approval for three weeks with no response.", department: "Human Resources", category: "Leave process", priority: "Low" },
];

const customers = ["Aarav Mehta", "Priya Sharma", "Rohan Gupta", "Ananya Iyer", "Vikram Singh", "Neha Kapoor", "Karan Patel", "Sneha Reddy", "Arjun Nair", "Isha Verma", "Rahul Das", "Meera Joshi"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

// Deterministic sample data so the server and browser render the same thing.
export function buildSampleComplaints(): Complaint[] {
  const out: Complaint[] = [];
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let i = 0; i < 60; i++) {
    const t = templates[Math.floor(rand() * templates.length)] ?? templates[0]!;
    const month = 6 + Math.floor((i / 60) * 6); // Jun–Nov 2026
    const day = 1 + Math.floor(rand() * 27);
    const statusRoll = rand();
    out.push({
      ...t,
      id: `CMP-${1001 + i}`,
      customer: customers[Math.floor(rand() * customers.length)] ?? "Guest",
      channel: CHANNELS[Math.floor(rand() * CHANNELS.length)] ?? "Email",
      status: statusRoll < 0.35 ? "Open" : statusRoll < 0.6 ? "In Progress" : "Resolved",
      date: `2026-${pad(month)}-${pad(day)}`,
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

const STOP = new Set("a an the and or but i my me we our you your is was were be been it its this that to of in on for with at by from as not no after before again have has had did do does any every very than then there their they he she his her over into out up so if all can cannot about".split(" "));

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.replace(/(ing|ed|es|s)$/, ""));
}

/** Cosine similarity of word-count vectors, 0..1. */
export function similarity(a: string, b: string): number {
  const va = new Map<string, number>();
  const vb = new Map<string, number>();
  for (const w of tokenize(a)) va.set(w, (va.get(w) ?? 0) + 1);
  for (const w of tokenize(b)) vb.set(w, (vb.get(w) ?? 0) + 1);
  let dot = 0;
  for (const [w, n] of va) dot += n * (vb.get(w) ?? 0);
  const mag = (v: Map<string, number>) => Math.sqrt([...v.values()].reduce((s, n) => s + n * n, 0));
  const d = mag(va) * mag(vb);
  return d === 0 ? 0 : dot / d;
}

export const complaintText = (c: Pick<Complaint, "title" | "description">) => `${c.title} ${c.description}`;

export function findSimilar(text: string, list: Complaint[], threshold = 0.3, excludeId?: string) {
  return list
    .filter((c) => c.id !== excludeId)
    .map((c) => ({ complaint: c, score: similarity(text, complaintText(c)) }))
    .filter((r) => r.score >= threshold)
    .sort((a, b) => b.score - a.score);
}

export interface RepeatGroup {
  customer: string;
  category: string;
  department: string;
  complaints: Complaint[];
}

/** A repeat complaint: the same customer raising the same category more than once. */
export function findRepeats(list: Complaint[]): RepeatGroup[] {
  const groups = new Map<string, RepeatGroup>();
  for (const c of list) {
    const key = `${c.customer}|${c.category}`;
    const g = groups.get(key) ?? { customer: c.customer, category: c.category, department: c.department, complaints: [] };
    g.complaints.push(c);
    groups.set(key, g);
  }
  return [...groups.values()]
    .filter((g) => g.complaints.length > 1)
    .sort((a, b) => b.complaints.length - a.complaints.length);
}

export interface Pattern {
  category: string;
  department: string;
  count: number;
  open: number;
  critical: number;
}

export function findPatterns(list: Complaint[]): Pattern[] {
  const m = new Map<string, Pattern>();
  for (const c of list) {
    const p = m.get(c.category) ?? { category: c.category, department: c.department, count: 0, open: 0, critical: 0 };
    p.count++;
    if (c.status !== "Resolved") p.open++;
    if (c.priority === "Critical" || c.priority === "High") p.critical++;
    m.set(c.category, p);
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}

export function countBy<T>(list: T[], key: (t: T) => string) {
  const m = new Map<string, number>();
  for (const x of list) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return [...m.entries()].map(([name, value]) => ({ name, value }));
}

/** Parse CSV with header: title,description,department,category,priority,customer,channel,date */
export function parseCsv(text: string): ComplaintDraft[] {
  const rows = text.trim().split(/\r?\n/);
  const header = (rows.shift() ?? "").split(",").map((h) => h.trim().toLowerCase());
  if (!header.includes("title") || !header.includes("description")) throw new Error("The CSV needs title and description columns.");
  const splitRow = (r: string) => {
    const cells: string[] = [];
    let cur = "";
    let q = false;
    for (const ch of r) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) {
        cells.push(cur);
        cur = "";
      } else cur += ch;
    }
    cells.push(cur);
    return cells.map((c) => c.trim());
  };
  return rows
    .filter((r) => r.trim())
    .map((r) => {
      const cells = splitRow(r);
      const get = (k: string) => cells[header.indexOf(k)] ?? "";
      const pr = get("priority") as Priority;
      return {
        title: get("title").slice(0, 160) || "Untitled complaint",
        description: get("description").slice(0, 3000),
        department: get("department").slice(0, 80) || "Customer Service",
        category: get("category").slice(0, 100) || "General",
        priority: PRIORITIES.includes(pr) ? pr : "Medium",
        customer: get("customer").slice(0, 120) || "Anonymous",
        channel: get("channel").slice(0, 60) || "Web Form",
        date: get("date") || new Date().toISOString().slice(0, 10),
      };
    })
    .filter((c) => c.description.trim());
}
