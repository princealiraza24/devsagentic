import Image from 'next/image';
import type { Article } from '@/lib/articles';

export default function ArticleThumbnail({ article }: { article: Article }) {
  return (
    <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-t-2xl">
      <Image
        src={article.image}
        alt={article.title}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover"
      />
    </div>
  );
}
