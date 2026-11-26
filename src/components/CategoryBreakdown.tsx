import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { computeCategoryBreakdown } from '../lib/analytics';
import { formatIDR } from '../lib/format';
import type { Transaction, TransactionType } from '../types/transaction';

interface CategoryBreakdownProps {
  transactions: Transaction[];
}

export function CategoryBreakdown({ transactions }: CategoryBreakdownProps) {
  const [selectedType, setSelectedType] = useState<TransactionType>('Pengeluaran');
  const slices = computeCategoryBreakdown(transactions, selectedType);
  const total = slices.reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Breakdown Kategori
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribusi {selectedType.toLowerCase()} berdasarkan kategori
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
          {(['Pengeluaran', 'Pemasukan'] as TransactionType[]).map((tipe) => (
            <button
              key={tipe}
              type="button"
              onClick={() => setSelectedType(tipe)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                selectedType === tipe
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tipe}
            </button>
          ))}
        </div>
      </div>

      {slices.length === 0 ? (
        <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-400 dark:border-slate-800 dark:text-slate-500">
          Belum ada data {selectedType.toLowerCase()} di periode ini.
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          <div className="relative h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="total"
                  nameKey="kategori"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={2}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.kategori} fill={slice.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatIDR(value)}
                  contentStyle={{
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                Total
              </span>
              <span className="text-xs font-bold text-slate-900 tabular-nums dark:text-white">
                {formatIDR(total, true)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {slices.slice(0, 6).map((slice) => (
              <div key={slice.kategori} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate">{slice.kategori}</span>
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatIDR(slice.total)}{' '}
                    <span className="font-normal text-slate-400 dark:text-slate-500">
                      ({slice.percentage.toFixed(0)}%)
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, slice.percentage)}%`,
                      backgroundColor: slice.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
