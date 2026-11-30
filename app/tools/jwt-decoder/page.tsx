import type { Metadata } from 'next';
import JwtDecoder from '@/components/tools/JwtDecoder';

export const metadata: Metadata = {
  title: 'JWT Decoder',
  description: 'Decode a signed JWT header and payload locally. This tool does not verify signatures.',
  alternates: { canonical: '/tools/jwt-decoder' },
};

export default function JwtDecoderPage() {
  return <JwtDecoder />;
}
