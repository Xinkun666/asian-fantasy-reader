import type { TokenUsageLog } from "@/lib/credits/types";

export function TokenUsageTable({ logs }: { logs: TokenUsageLog[] }) {
  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">
        Token usage
      </h2>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.2em] text-neutral-500">
            <tr>
              <th className="py-3">Time</th>
              <th>Task</th>
              <th>Provider</th>
              <th>Tokens</th>
              <th>Cost</th>
              <th>Credits</th>
              <th>Cache</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="py-3 text-neutral-500">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td>{log.job_type}</td>
                <td>
                  {log.provider} / {log.model}
                </td>
                <td>{Number(log.total_tokens ?? 0).toLocaleString()}</td>
                <td>${Number(log.cost_usd ?? 0).toFixed(6)}</td>
                <td>{Number(log.credit_cost ?? 0).toLocaleString()}</td>
                <td>{log.cache_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
