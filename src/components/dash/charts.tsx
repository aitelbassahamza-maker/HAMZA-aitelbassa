import { Disclosure } from '@/components/ui/basic';

type Point = { label: string; value: number };

/** Both charts show one series, so they need one colour and no legend. Exact figures: on hover, on focus and in the table. */
export function Columns({ data, format, table, heads }: { data: Point[]; format: (n: number) => string; table: string; heads: [string, string] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const best = data.reduce((at, d, i) => (d.value >= data[at].value ? i : at), 0);
  return (
    <>
      <ul className="grid h-52 gap-1 border-b border-line" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
        {data.map((d, i) => (
          <li key={d.label} tabIndex={0} aria-label={`${d.label}: ${format(d.value)}`} className="group relative flex h-full flex-col items-center justify-end rounded-t-md hover:bg-mist/60">
            <span className={`mb-1 text-[0.85rem] whitespace-nowrap ${i === best || i === data.length - 1 ? 'text-ink' : 'invisible group-hover:visible group-focus:visible'}`}>{format(d.value)}</span>
            <span className="w-full max-w-6 rounded-t-[4px] bg-leaf" style={{ height: `${(d.value / max) * 82}%` }} />
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-1.5 grid gap-1 text-center text-[0.85rem] text-ink-soft" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>{data.map((d) => <span key={d.label}>{d.label}</span>)}</div>
      <Disclosure title={<span className="text-[0.92rem]">{table}</span>} className="mt-4">
        <table className="w-full text-start"><thead><tr className="border-b border-line">{heads.map((h) => <th key={h} scope="col" className="py-1 text-start font-medium">{h}</th>)}</tr></thead>
          <tbody>{data.map((d) => <tr key={d.label} className="border-b border-line"><td className="py-1">{d.label}</td><td className="tabular-nums">{format(d.value)}</td></tr>)}</tbody></table>
      </Disclosure>
    </>
  );
}

/** Horizontal bars with the figure written beside each one: it is its own table. */
export function Bars({ data }: { data: Point[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label}>
          <p className="mb-1 flex justify-between gap-3 text-[0.95rem]"><span>{d.label}</span><span className="font-medium text-forest tabular-nums">{d.value}</span></p>
          <span className="block h-2.5 rounded-e-[4px] bg-leaf" style={{ width: `${(d.value / max) * 100}%`, minWidth: d.value ? 4 : 0 }} />
        </li>
      ))}
    </ul>
  );
}
