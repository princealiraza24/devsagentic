import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact DevAgentic',
  description: 'Contact DevAgentic about corrections, collaboration, and technical questions.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
