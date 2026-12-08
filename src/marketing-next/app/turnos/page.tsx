import type { Metadata } from 'next';
import { HOME_TITLE, HOME_DESCRIPTION } from '@/app/(lib)/homeMeta';

// /turnos es un duplicado exacto de la home: canonical a '/' y noindex,follow
// para que Google consolide señales en la home y no indexe esta copia.
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  robots: { index: false, follow: true },
};

export { default } from '../page';
