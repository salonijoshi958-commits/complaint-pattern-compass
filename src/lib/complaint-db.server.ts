import { createClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/integrations/supabase/types";
import type { Complaint, ComplaintDraft, Priority, Status } from "./complaints";

type ComplaintRow = Tables<"complaints">;

function getPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function toComplaint(row: ComplaintRow): Complaint {
  return {
    id: `CMP-${row.id}`,
    title: row.title,
    description: row.description,
    department: row.department,
    category: row.category,
    priority: row.priority as Priority,
    status: row.status as Status,
    customer: row.customer,
    channel: row.channel,
    date: row.complaint_date,
    isSample: row.is_sample,
    updatedAt: row.updated_at,
  };
}

export async function listComplaints(): Promise<Complaint[]> {
  const { data, error } = await getPublicClient()
    .from("complaints")
    .select("*")
    .order("complaint_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) {
    console.error("Complaint list failed", error);
    throw new Error("Complaints could not be loaded. Please refresh and try again.");
  }
  return data.map(toComplaint);
}

export async function insertComplaints(drafts: ComplaintDraft[]): Promise<Complaint[]> {
  const { data, error } = await getPublicClient()
    .from("complaints")
    .insert(
      drafts.map((c) => ({
        title: c.title,
        description: c.description,
        department: c.department,
        category: c.category,
        priority: c.priority,
        customer: c.customer,
        channel: c.channel,
        complaint_date: c.date,
        status: "Open",
        is_sample: false,
      })),
    )
    .select();
  if (error) {
    console.error("Complaint insert failed", error);
    throw new Error("The complaint could not be saved. Check the details and try again.");
  }
  return data.map(toComplaint);
}

export async function updateComplaintStatus(id: string, status: Status): Promise<Complaint> {
  const numericId = Number(id.replace("CMP-", ""));
  const { data, error } = await getPublicClient()
    .from("complaints")
    .update({ status })
    .eq("id", numericId)
    .select()
    .single();
  if (error) {
    console.error("Complaint status update failed", error);
    throw new Error("The status could not be updated. Please try again.");
  }
  return toComplaint(data);
}
