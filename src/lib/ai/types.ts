import { z } from 'zod';

/** One shape for every tool: the interface hides the parts that are empty. */
export const outputSchema = z.object({
  headline: z.string().describe('Short attractive title'),
  body: z.string().describe('Main text, ready to copy. Line breaks allowed. No markdown.'),
  cta: z.string().describe('One short call to action, or an empty string'),
  hashtags: z.array(z.string()).describe('Relevant hashtags starting with #, or an empty list'),
  ideas: z.array(z.string()).describe('List items: advertising ideas, benefits, arguments or tips depending on the task'),
});
export type AiOutput = z.infer<typeof outputSchema>;

export const editedOutputSchema = z.object({
  headline: z.string().max(300), body: z.string().max(6000), cta: z.string().max(300),
  hashtags: z.array(z.string().max(80)).max(30), ideas: z.array(z.string().max(600)).max(20),
});

export const contentLanguages = ['ar', 'darija', 'fr', 'en'] as const;
export const audiences = ['families', 'women', 'youth', 'tourists', 'professionals', 'diaspora'] as const;
export const tones = ['warm', 'professional', 'festive', 'promo'] as const;
export const networks = ['facebook', 'instagram', 'tiktok', 'whatsapp'] as const;

export type ContentLanguage = (typeof contentLanguages)[number];
export type Audience = (typeof audiences)[number];
export type Tone = (typeof tones)[number];
export type Network = (typeof networks)[number];

export type AiRequest = {
  tool: string;
  contentType: string;
  product: string;
  details: string;
  audience: Audience;
  tone: Tone;
  network: Network;
  language: ContentLanguage;
  business: { name: string; category: string; city: string; description: string };
  photo?: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; base64: string };
  variant: number; // 0 for the first version, then 1, 2... for "Regenerate"
};

export interface AiProvider {
  source: 'ai' | 'demo';
  model: string | null;
  generate(request: AiRequest): Promise<AiOutput>;
  summarizeAudit(input: { language: ContentLanguage; business: string; score: number; areas: { name: string; score: number }[] }): Promise<string>;
}

export class AiError extends Error {
  constructor(public code: 'busy' | 'refused' | 'unavailable', cause?: unknown) {
    super(code, { cause });
  }
}
