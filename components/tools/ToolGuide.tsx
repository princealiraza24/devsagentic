import fs from 'node:fs/promises';
import path from 'node:path';
import ReactMarkdown from 'react-markdown';

export default async function ToolGuide({ slug }: { slug: string }) {
  const filePath = path.join(process.cwd(), 'content', 'tools', `${slug}.md`);
  const source = await fs.readFile(filePath, 'utf8');
  const body = source.replace(/^# .+\r?\n/, '');

  return (
    <article className="prose prose-lg prose-slate mt-12 max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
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
        }}
      >
        {body}
      </ReactMarkdown>
    </article>
  );
}
