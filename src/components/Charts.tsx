import React from 'react';

export interface HistogramBin {
  label: string;
  value: number;
  sublabel?: string;
}

interface BarHistogramProps {
  title: string;
  bins: HistogramBin[];
  unitPrefix?: string;
  emptyText?: string;
}

export const BarHistogram: React.FC<BarHistogramProps> = ({
  title,
  bins,
  unitPrefix = '',
  emptyText = 'No data available yet.',
}) => {
  const maxVal = Math.max(1, ...bins.map((b) => b.value));

  return (
    <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#1A211C]">{title}</h3>
        <span className="font-mono text-[11px] text-[#70756D]">
          {bins.length} {bins.length === 1 ? 'bucket' : 'buckets'}
        </span>
      </div>

      {bins.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#70756D]">{emptyText}</div>
      ) : (
        <div className="h-48 flex items-end justify-around gap-3 pt-4 pb-2 border-b border-[#ECECE6]">
          {bins.map((bin) => {
            const heightPct = Math.max(6, Math.round((bin.value / maxVal) * 100));
            return (
              <div
                key={bin.label}
                className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
              >
                <span className="font-mono text-[11px] tabular-nums text-[#555C53]">
                  {unitPrefix}
                  {bin.value.toLocaleString('en-IN')}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full rounded-t-md bg-[#2E5E35] transition-[height]"
                    title={`${bin.label}: ${unitPrefix}${bin.value}`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#1A211C] truncate w-full text-center">
                  {bin.label}
                </span>
                {bin.sublabel && (
                  <span className="font-mono text-[10px] text-[#70756D] truncate w-full text-center">
                    {bin.sublabel}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
