'use client';
import { clsx } from 'clsx';
import { useState } from 'react';
import { deleteContent, saveContent } from '@/lib/actions/client';
import type { AiOutput } from '@/lib/ai/types';
import { Badge, buttonClass } from '@/components/ui/basic';
import { ActionForm, CopyButton, DeleteButton, SubmitButton } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

export type Content = { id: string; output: AiOutput; source: 'ai' | 'demo'; saved: boolean; language: string; title: string };

/** Plain text, as the person will paste it. */
export const asText = (o: AiOutput) =>
  [o.headline, o.body, o.ideas.map((i) => `• ${i}`).join('\n'), o.cta, o.hashtags.join(' ')].filter(Boolean).join('\n\n');

const isArabic = (language: string) => language === 'ar' || language === 'darija';

/** Shows one generated text and everything one can do with it: edit, copy, keep, export, delete. */
export function Result({ content, removable }: { content: Content; removable?: boolean }) {
  const { t } = useI18n();
  const s = t.studio;
  const [output, setOutput] = useState(content.output);
  const [saved, setSaved] = useState(content.saved);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(output);
  const direction = isArabic(content.language) ? 'rtl' : 'ltr';
  const set = (part: Partial<AiOutput>) => setDraft({ ...draft, ...part });

  function exportText() {
    const url = URL.createObjectURL(new Blob(['\ufeff', asText(output)], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${content.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'texte'}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (editing) {
    const clean: AiOutput = { ...draft, ideas: draft.ideas.map((i) => i.trim()).filter(Boolean), hashtags: draft.hashtags.filter(Boolean) };
    const area = (label: string, value: string, change: (v: string) => void, rows: number) => (
      <label className="block"><span className="mb-1 block font-medium text-forest">{label}</span>
        <textarea className="field" rows={rows} dir={direction} value={value} onChange={(e) => change(e.target.value)} /></label>
    );
    return (
      <ActionForm action={saveContent} className="space-y-4" onOk={() => { setOutput(clean); setSaved(true); setEditing(false); }}>
        <input type="hidden" name="id" value={content.id} /><input type="hidden" name="saved" value="1" /><input type="hidden" name="output" value={JSON.stringify(clean)} />
        {area(s.headline, draft.headline, (headline) => set({ headline }), 2)}
        {area(s.body, draft.body, (body) => set({ body }), 8)}
        {(draft.ideas.length > 0 || output.ideas.length > 0) && area(s.ideas, draft.ideas.join('\n'), (v) => set({ ideas: v.split('\n') }), 5)}
        {(draft.cta || output.cta) && area(s.cta, draft.cta, (cta) => set({ cta }), 1)}
        {(draft.hashtags.length > 0 || output.hashtags.length > 0) && area(s.hashtags, draft.hashtags.join(' '), (v) => set({ hashtags: v.split(' ') }), 2)}
        <div className="flex flex-wrap gap-2"><SubmitButton>{t.ui.save}</SubmitButton><button type="button" className={buttonClass('quiet')} onClick={() => setEditing(false)}>{t.ui.cancel}</button></div>
      </ActionForm>
    );
  }
  return (
    <article>
      <p className="mb-3 flex flex-wrap gap-2"><Badge tone={content.source === 'ai' ? 'green' : 'amber'}>{content.source === 'ai' ? t.ui.aiContent : t.ui.demoContent}</Badge>{saved && <Badge>{s.savedOne}</Badge>}</p>
      <div dir={direction} className={clsx('text-start', direction === 'rtl' && 'text-[1.06rem]')}>
        {output.headline && <h3 className="text-xl">{output.headline}</h3>}
        {output.body && <p className="mt-3 whitespace-pre-line">{output.body}</p>}
        {output.ideas.length > 0 && <ul className="mt-3 list-disc space-y-1.5 ps-5">{output.ideas.map((idea, i) => <li key={i}>{idea}</li>)}</ul>}
        {output.cta && <p className="mt-3 font-medium text-forest">{output.cta}</p>}
        {output.hashtags.length > 0 && <p className="mt-3 break-words text-leaf-dark">{output.hashtags.join(' ')}</p>}
      </div>
      <p className="mt-4 text-[0.92rem] text-ink-soft">{s.review}</p>
      <div className="mt-4 flex flex-wrap items-start gap-2">
        <CopyButton small text={asText(output)} />
        <button type="button" className={buttonClass('secondary', true)} onClick={() => { setDraft(output); setEditing(true); }}>{t.ui.edit}</button>
        {!saved && (
          <ActionForm action={saveContent} onOk={() => setSaved(true)}>
            <input type="hidden" name="id" value={content.id} /><input type="hidden" name="saved" value="1" /><input type="hidden" name="output" value={JSON.stringify(output)} />
            <SubmitButton look="secondary" small>{s.keep}</SubmitButton>
          </ActionForm>
        )}
        <button type="button" className={buttonClass('secondary', true)} onClick={exportText}>{s.export}</button>
        {removable && <DeleteButton action={deleteContent} fields={{ id: content.id }} />}
      </div>
    </article>
  );
}
