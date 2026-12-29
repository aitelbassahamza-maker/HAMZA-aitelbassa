/** Registry of AI tools. To add a tool: add an entry here and its labels in src/content/app. */
export const aiTools = {
  studio: {
    facebook_post: 'A Facebook post of 60 to 110 words that tells a small story about the product.',
    instagram_post: 'An Instagram post: a first line that stops the scroll, then 40 to 80 words.',
    instagram_caption: 'A very short Instagram caption: one or two sentences.',
    tiktok_script: 'A TikTok script of 20 to 30 seconds. In body, write numbered scenes with what we see and what is said.',
    promo_ad: 'A promotional advertisement: a strong headline, a benefit, the offer to complete by the seller.',
    product_description: 'A product description for a shop page: material, use, origin, care.',
    whatsapp_message: 'A polite WhatsApp promotional message under 60 words, easy to forward.',
    campaign_ideas: 'A marketing campaign concept in body, and at least four concrete actions in ideas.',
  },
  product: {
    description: 'A complete product description of 80 to 120 words.',
    benefits: 'The real benefits of the product for the buyer. Put one benefit per item in ideas, with a one-sentence introduction in body.',
    title: 'Optimised product titles. Best title in headline, four alternatives in ideas, and a one-sentence explanation in body.',
    arguments: 'Sales arguments for a conversation with a customer, including answers to common objections. One per item in ideas.',
    catalog: 'A catalog entry: 30 to 45 words, factual, consistent style.',
    photography: 'Advice to photograph this precise product with a phone: light, background, angles, props. One tip per item in ideas.',
  },
} as const;

export type ToolId = keyof typeof aiTools;
export type StudioType = keyof (typeof aiTools)['studio'];
export type ProductTask = keyof (typeof aiTools)['product'];
export const studioTypes = Object.keys(aiTools.studio) as StudioType[];
export const productTasks = Object.keys(aiTools.product) as ProductTask[];

export const taskBrief = (tool: string, type: string): string | undefined =>
  tool === 'studio' || tool === 'product' ? (aiTools[tool] as Record<string, string>)[type] : undefined;
