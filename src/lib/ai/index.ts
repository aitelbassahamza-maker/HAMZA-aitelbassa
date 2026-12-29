import 'server-only';
import { hasAi } from '@/lib/env';
import { anthropicProvider } from './anthropic';
import { demoProvider } from './demo';
import type { AiProvider } from './types';

/** Without an API key the platform still works, with prepared templates marked as demo content. */
export const aiProvider = (): AiProvider => (hasAi() ? anthropicProvider : demoProvider);
