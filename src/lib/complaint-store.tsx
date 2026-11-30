import { createContext, useContext, useState, type ReactNode } from "react";
import { buildSampleComplaints, type Complaint } from "./complaints";

interface Store {
  complaints: Complaint[];
  add: (items: Complaint[]) => void;
  update: (id: string, patch: Partial<Complaint>) => void;
  reset: () => void;
  nextId: () => number;
}

const Ctx = createContext<Store | null>(null);

export function ComplaintProvider({ children }: { children: ReactNode }) {
  const [complaints, setComplaints] = useState<Complaint[]>(buildSampleComplaints);
  const store: Store = {
    complaints,
    add: (items) => setComplaints((prev) => [...items, ...prev]),
    update: (id, patch) => setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c))),
    reset: () => setComplaints(buildSampleComplaints()),
    nextId: () => 1001 + complaints.reduce((m, c) => Math.max(m, Number(c.id.replace(/\D/g, "")) - 1000), 0),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useComplaints() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useComplaints must be used inside ComplaintProvider");
  return s;
}
