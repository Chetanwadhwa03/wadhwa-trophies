import type { Metadata } from 'next';
import './studio.css';

export const metadata: Metadata = {
  title: 'Staff workspace',
  robots: { index: false, follow: false, nocache: true },
};
export const dynamic = 'force-dynamic';

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
