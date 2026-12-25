import Image from 'next/image';
import type { Article } from '@/lib/articles';

export default function ArticleThumbnail({ article }: { article: Article }) {
  return (
    <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-t-2xl bg-gradient-to-br from-blue-100 via-white to-indigo-100">
      {article.image ? (
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-end p-6">
          <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-blue-700">
            {article.category}
          </span>
        </div>
      )}
    </div>
  );
}
