export interface StatItem {
  label: string;
  value: number | string;
  accent?: 'navy' | 'gold' | 'burgundy' | 'green' | 'slate';
  hint?: string;
}

const VALUE_COLOR: Record<NonNullable<StatItem['accent']>, string> = {
  navy: 'text-[#102C54]',
  gold: 'text-[#8C6413]',
  burgundy: 'text-[#741B35]',
  green: 'text-[#166534]',
  slate: 'text-[#0B1F3D]',
};

export function ComplaintStatGrid({ items, cols }: { items: StatItem[]; cols?: string }) {
  const gridCols =
    cols ??
    (items.length >= 7
      ? 'grid-cols-2 sm:grid-cols-4 xl:grid-cols-7'
      : items.length === 6
        ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5');

  return (
    <div
      className={`grid ${gridCols} bg-[#FFFDF5] border border-[#102C54]/12 rounded-lg overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#102C54]/10`}
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 py-4 flex flex-col justify-between min-w-0">
          <p className="text-xs font-medium text-[#0B1F3D]/65 truncate">{item.label}</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums leading-none ${
              VALUE_COLOR[item.accent ?? 'slate']
            }`}
          >
            {item.value}
          </p>
          {item.hint && <p className="mt-1.5 text-[11px] text-[#0B1F3D]/55 truncate">{item.hint}</p>}
        </div>
      ))}
    </div>
  );
}
