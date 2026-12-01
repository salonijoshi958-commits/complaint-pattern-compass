import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BrainCircuit, LayoutDashboard, FileText, Copy, Search, Building2, Lightbulb, Repeat, Menu, X } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/complaints", label: "Complaints", icon: FileText },
  { to: "/similar", label: "Similar Complaints", icon: Copy },
  { to: "/root-cause", label: "Root-Cause Analysis", icon: Search },
  { to: "/departments", label: "Department Analytics", icon: Building2 },
  { to: "/prevention", label: "Prevention Plan", icon: Lightbulb },
  { to: "/repeat", label: "Repeat Tracking", icon: Repeat },
] as const;

function Brand() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <BrainCircuit className="size-5" />
      </div>
      <div className="leading-tight">
        <div className="font-bold">GrievanceIQ</div>
        <div className="text-xs text-sidebar-foreground/70">AI complaint intelligence</div>
      </div>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((n) => (
        <Link
          key={n.to}
          to={n.to}
          onClick={onNavigate}
          activeOptions={{ exact: true }}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          activeProps={{ className: "bg-sidebar-accent !text-sidebar-accent-foreground font-medium" }}
        >
          <n.icon className="size-4 shrink-0" />
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col gap-8 bg-sidebar p-5 text-sidebar-foreground lg:flex">
        <Brand />
        <NavLinks />
        <div className="mt-auto rounded-lg bg-sidebar-accent p-3 text-xs text-sidebar-foreground/80">
          Shared workspace: complaints and status changes are saved. Sample records are clearly labelled.
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 text-sidebar-foreground lg:hidden">
        <Brand />
        <button aria-label="Open menu" onClick={() => setOpen(!open)} className="rounded-md p-2 hover:bg-sidebar-accent">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>
      {open && (
        <div className="sticky top-[60px] z-20 bg-sidebar p-3 lg:hidden">
          <NavLinks onNavigate={() => setOpen(false)} />
        </div>
      )}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon }: { label: string; value: ReactNode; hint?: string; icon: typeof FileText }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-accent">
          <Icon className="size-4" />
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold text-foreground">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border bg-card p-5 shadow-card ${className}`}>
      {title && <h2 className="mb-4 font-semibold text-foreground">{title}</h2>}
      {children}
    </section>
  );
}

const priorityStyle: Record<string, string> = {
  Critical: "bg-destructive/15 text-destructive",
  High: "bg-accent/15 text-accent",
  Medium: "bg-warning/20 text-foreground",
  Low: "bg-muted text-muted-foreground",
  Open: "bg-destructive/10 text-destructive",
  "In Progress": "bg-warning/20 text-foreground",
  Resolved: "bg-success/15 text-success",
};

export function Pill({ value }: { value: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${priorityStyle[value] ?? "bg-secondary text-secondary-foreground"}`}>{value}</span>;
}
