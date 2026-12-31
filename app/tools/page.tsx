import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { tools } from '@/lib/tools';

export const metadata: Metadata = {
  title: 'Developer Tools',
  description: 'Free browser-based tools for AI engineers and web developers.',
  alternates: { canonical: '/tools' },
};

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="mb-4 text-4xl font-extrabold text-slate-900">Developer Tools</h1>
        <p className="text-xl text-slate-600">
          Small, privacy-conscious tools for AI engineering and modern web development.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tools.map(({ href, title, description, image, imageAlt }) => {
          return (
            <Link
              key={href}
              href={href}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <Image
                src={image}
                alt={imageAlt ?? ''}
                width={1200}
                height={630}
                className="aspect-[1200/630] w-full object-cover"
              />
              <div className="p-6">
                <h2 className="mb-2 text-xl font-bold text-slate-900 group-hover:text-blue-600">{title}</h2>
                <p className="text-slate-600">{description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
