"use client";

import { formatInr } from "@/lib/admin/utils";

export function RevenueExpenseBarChart({
  data,
}: {
  data: Array<{ label: string; income: number; expense: number }>;
}) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-[#6E5652] py-8 text-center">
        No recorded payments or expenses yet to plot monthly performance.
      </p>
    );
  }

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.income, d.expense])
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-5 text-xs text-[#6E5652]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3B2926]" />
          Recorded Income
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C58B91]" />
          Recorded Expenses
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 items-end pt-3">
        {data.map((item) => {
          const incomePct = Math.max(4, Math.round((item.income / maxVal) * 100));
          const expensePct = Math.max(4, Math.round((item.expense / maxVal) * 100));
          return (
            <div key={item.label} className="flex flex-col items-center gap-2">
              <div className="w-full h-36 flex items-end justify-center gap-2 rounded-2xl bg-[#FDF2F3]/70 p-2.5 border border-[#E8BFC3]/50">
                <div
                  className="w-5 rounded-t-lg bg-[#3B2926] transition-all duration-500"
                  style={{ height: `${item.income > 0 ? incomePct : 3}%` }}
                  title={`Income: ${formatInr(item.income)}`}
                />
                <div
                  className="w-5 rounded-t-lg bg-[#C58B91] transition-all duration-500"
                  style={{ height: `${item.expense > 0 ? expensePct : 3}%` }}
                  title={`Expenses: ${formatInr(item.expense)}`}
                />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-[#3B2926]">{item.label}</p>
                <p className="text-[10px] text-[#6E5652]">
                  {formatInr(item.income - item.expense)} net
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBreakdownBars({
  items,
  formatValue = (v) => String(v),
}: {
  items: Array<{ label: string; value: number; sublabel?: string }>;
  formatValue?: (val: number) => string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-[#6E5652] py-6 text-center">No records available yet.</p>;
  }

  const maxVal = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#3B2926]">{item.label}</span>
              <span className="text-[#6E5652]">
                {formatValue(item.value)}
                {item.sublabel ? ` • ${item.sublabel}` : ""}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#FDF2F3] overflow-hidden border border-[#E8BFC3]/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B2926] via-[#A56970] to-[#C5A46D] transition-all duration-500"
                style={{ width: `${item.value > 0 ? pct : 0}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
