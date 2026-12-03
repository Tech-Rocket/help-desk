"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function HealthStatus() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await api.health.$get();
      if (!res.ok) throw new Error(`Server responded with ${res.status}`);
      return res.json();
    },
  });

  if (isPending) return <p className="text-zinc-500">Checking server…</p>;

  if (isError)
    return (
      <p className="text-red-600">Server unreachable: {error.message}</p>
    );

  return (
    <p className="text-green-600">
      Server status: <strong>{data.status}</strong>{" "}
      <span className="text-zinc-500">({data.timestamp})</span>
    </p>
  );
}
