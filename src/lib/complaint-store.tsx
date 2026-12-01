import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createContext, useContext, type ReactNode } from "react";
import type { Complaint, ComplaintDraft, Status } from "./complaints";
import { changeComplaintStatus, fetchComplaints, submitComplaints } from "./complaints.functions";

interface Store {
  complaints: Complaint[];
  add: (items: ComplaintDraft[]) => Promise<Complaint[]>;
  update: (id: string, status: Status) => Promise<Complaint>;
  isAdding: boolean;
  updatingId: string | null;
}

const Ctx = createContext<Store | null>(null);

function recentFirst(list: Complaint[]) {
  return [...list].sort((a, b) => b.date.localeCompare(a.date) || Number(b.id.slice(4)) - Number(a.id.slice(4)));
}

export const complaintsQueryOptions = queryOptions({
  queryKey: ["complaints"],
  queryFn: () => fetchComplaints(),
  staleTime: 30_000,
});

export function ComplaintProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: complaints } = useSuspenseQuery(complaintsQueryOptions);
  const submit = useServerFn(submitComplaints);
  const changeStatus = useServerFn(changeComplaintStatus);

  const addMutation = useMutation({
    mutationFn: (items: ComplaintDraft[]) => submit({ data: { complaints: items } }),
    onSuccess: (rows) => {
      queryClient.setQueryData<Complaint[]>(["complaints"], (old = []) => recentFirst([...rows, ...old]));
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Status }) => changeStatus({ data: { id, status } }),
    onSuccess: (row) => {
      queryClient.setQueryData<Complaint[]>(["complaints"], (old = []) => old.map((c) => (c.id === row.id ? row : c)));
    },
  });

  const store: Store = {
    complaints,
    add: addMutation.mutateAsync,
    update: (id, status) => updateMutation.mutateAsync({ id, status }),
    isAdding: addMutation.isPending,
    updatingId: updateMutation.isPending ? updateMutation.variables.id : null,
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useComplaints() {
  const store = useContext(Ctx);
  if (!store) throw new Error("useComplaints must be used inside ComplaintProvider");
  return store;
}
