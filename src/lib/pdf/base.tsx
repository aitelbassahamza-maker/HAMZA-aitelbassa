import path from 'node:path';
import { Document, Font, Image, Page, Text, View, type Styles } from '@react-pdf/renderer';
import type { ReactNode } from 'react';
import { appDict } from '@/lib/i18n/server';
import { isDemo } from '@/lib/env';
import type { Locale } from '@/lib/i18n/config';

const font = (file: string) => path.join(process.cwd(), 'src/assets/fonts', file);
Font.register({ family: 'Readex', fonts: [{ src: font('ReadexPro-400.ttf'), fontWeight: 400 }, { src: font('ReadexPro-600.ttf'), fontWeight: 600 }] });
Font.registerHyphenationCallback((word) => [word]); // never cut a word in two

export const ink = { forest: '#003d49', leaf: '#0c6b72', sage: '#9fcdca', mist: '#e3f0ef', sand: '#f3ecdf', wool: '#d9532f', text: '#1f3336', soft: '#4f6265', line: '#dae5e4', amber: '#7a5410' };
type Style = Styles[string];

/** Words and rows that follow the reading direction of the language. */
export function kit(locale: Locale) {
  const rtl = locale === 'ar';
  // Line height is set on each text: the renderer does not work out an inherited one from the size of the text.
  const flow: Style = { fontSize: 10, lineHeight: 1.45, ...(rtl ? { direction: 'rtl', textAlign: 'right' } : { textAlign: 'left' }) };
  return {
    rtl,
    T: ({ style, children }: { style?: Style; children: ReactNode }) => <Text style={{ ...flow, ...style }}>{children}</Text>,
    Row: ({ style, children }: { style?: Style; children: ReactNode }) => <View style={{ display: 'flex', flexDirection: rtl ? 'row-reverse' : 'row', ...style }}>{children}</View>,
    H: ({ children }: { children: ReactNode }) => <Text minPresenceAhead={60} style={{ ...flow, fontSize: 13, fontWeight: 600, color: ink.forest, marginTop: 16, marginBottom: 6 }}>{children}</Text>,
  };
}

const logo = path.join(process.cwd(), 'src/assets/logo/logo-horizontal.png');

export function Sheet({ locale, title, children, size = 'A4', brand = true }: { locale: Locale; title: string; children: ReactNode; size?: 'A4' | 'A5' | 'A6'; brand?: boolean }) {
  const { Row, T } = kit(locale);
  const t = appDict(locale).pdf;
  const pad = size === 'A4' ? 42 : 26;
  return (
    <Document title={title} author="Coop Digital Boost" language={locale}>
      <Page size={size} style={{ fontFamily: 'Readex', fontSize: 10, lineHeight: 1.5, color: ink.text, paddingHorizontal: pad, paddingTop: pad, paddingBottom: pad + 14 }}>
        {brand && (
          <Row style={{ marginBottom: 20 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- a PDF image has no alt */}
            <Image src={logo} style={{ width: 175 }} />
          </Row>
        )}
        {children}
        <View fixed style={{ position: 'absolute', bottom: 20, left: pad, right: pad }}>
          <T style={{ fontSize: 8, color: ink.soft }}>{brand ? t.page : ''}{isDemo() ? `${brand ? '  |  ' : ''}${t.demo}` : ''}</T>
        </View>
      </Page>
    </Document>
  );
}
