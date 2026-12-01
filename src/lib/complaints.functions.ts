import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const complaintDraftSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().trim().min(1, "Description is required").max(3000),
  department: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(100),
  priority: z.enum(["Low", "Medium", "High", "Critical"]),
  customer: z.string().trim().min(1).max(120),
  channel: z.string().trim().min(1).max(60),
  date: z.iso.date(),
});

export const fetchComplaints = createServerFn({ method: "GET" }).handler(async () => {
  const { listComplaints } = await import("./complaint-db.server");
  return listComplaints();
});

export const submitComplaints = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ complaints: z.array(complaintDraftSchema).min(1).max(200) }).parse(input))
  .handler(async ({ data }) => {
    const { insertComplaints } = await import("./complaint-db.server");
    return insertComplaints(data.complaints);
  });

export const changeComplaintStatus = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({ id: z.string().regex(/^CMP-\d+$/), status: z.enum(["Open", "In Progress", "Resolved"]) })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { updateComplaintStatus } = await import("./complaint-db.server");
    return updateComplaintStatus(data.id, data.status);
  });
