import { CREDIT_COST_ROWS } from "@/lib/pricing/packages";

export function CreditCostTable() {
  return (
    <section className="rounded-[2rem] border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-2xl font-black text-neutral-950 dark:text-white">
        AI credit reference
      </h2>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
        Actual costs depend on provider pricing and chapter length. Phase 4
        records usage and refunds unused reserved credits.
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.2em] text-neutral-500">
            <tr>
              <th className="py-3">Task</th>
              <th>Estimate</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900">
            {CREDIT_COST_ROWS.map((row) => (
              <tr key={row.task}>
                <td className="py-3 font-semibold text-neutral-950 dark:text-white">
                  {row.task}
                </td>
                <td>{row.estimate}</td>
                <td className="text-neutral-600 dark:text-neutral-400">
                  {row.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
