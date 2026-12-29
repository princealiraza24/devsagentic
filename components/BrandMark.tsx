import Image from 'next/image';

export default function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold text-blue-600">
      <Image
        src="/logo.png"
        alt="DevAgentic logo"
        width={38}
        height={38}
        className="h-9 w-9"
      />
      {!compact && <span>DevAgentic</span>}
    </span>
  );
}
