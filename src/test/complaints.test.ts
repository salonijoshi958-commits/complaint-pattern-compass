import { describe, expect, it } from "vitest";
import { findRepeats, findSimilar, similarity, type Complaint } from "@/lib/complaints";

const base: Complaint = { id: "1", title: "", description: "", department: "Billing", category: "Duplicate charge", priority: "High", status: "Open", customer: "A", channel: "Email", date: "2026-11-01" };

describe("complaint logic", () => {
  it("rates reworded duplicates as more similar than unrelated complaints", () => {
    const a = "Charged twice for my monthly subscription";
    expect(similarity(a, "Duplicate charge, I was charged twice for subscription")).toBeGreaterThan(similarity(a, "Package arrived damaged"));
  });
  it("finds similar complaints above threshold", () => {
    const list = [{ ...base, id: "x", title: "Charged twice", description: "charged twice for subscription" }, { ...base, id: "y", title: "Late delivery", description: "parcel late" }];
    expect(findSimilar("charged twice subscription", list, 0.3).map((r) => r.complaint.id)).toEqual(["x"]);
  });
  it("flags same customer + same category as a repeat", () => {
    const list = [{ ...base, id: "1" }, { ...base, id: "2" }, { ...base, id: "3", customer: "B" }];
    const r = findRepeats(list);
    expect(r).toHaveLength(1);
    expect(r[0]?.customer).toBe("A");
  });
});
