import { TextArea, TextField } from '@/components/ui/form';
import { localeNames, locales, type Localized } from '@/lib/i18n/config';

/** The same field in the three languages. Lists are written one item per line. */
export function Trio({ name, label, value, rows }: { name: string; label: string; value?: Localized<string | string[]>; rows?: number }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {locales.map((l) => {
        const v = value?.[l];
        const props = { name: `${name}_${l}`, label: `${label} (${localeNames[l]})`, defaultValue: Array.isArray(v) ? v.join('\n') : v ?? '', dir: l === 'ar' ? 'rtl' : 'ltr', lang: l, optional: l !== 'fr' };
        return rows ? <TextArea key={l} rows={rows} {...props} /> : <TextField key={l} {...props} />;
      })}
    </div>
  );
}
