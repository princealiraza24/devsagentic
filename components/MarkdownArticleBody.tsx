import fs from 'node:fs/promises';
import path from 'node:path';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';

type MarkdownArticleBodyProps = {
  slug: string;
  image: string;
  imageAlt: string;
};

export default async function MarkdownArticleBody({
  slug,
  image,
  imageAlt,
}: MarkdownArticleBodyProps) {
  const filePath = path.join(process.cwd(), 'content', 'blog', `${slug}.md`);
  const source = await fs.readFile(filePath, 'utf8');
  const body = source
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, '')
    .replace(/^# .+\r?\n/, '')
    .replace(/^!\[[^\]]*\]\([^)]+\)\r?\n/, '');

  return (
    <div className="prose prose-lg prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
      <figure className="my-8">
        <Image src={image} width={1200} height={630} alt={imageAlt} priority />
      </figure>
      <ReactMarkdown
        components={{
          a: ({ href, children, ...props }) => {
            if (href?.startsWith('/')) {
              return <a href={href} {...props}>{children}</a>;
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
              </a>
            );
          },
          img: () => null,
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
