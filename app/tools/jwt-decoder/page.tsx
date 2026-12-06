import type { Metadata } from 'next';
import JwtDecoder from '@/components/tools/JwtDecoder';

export const metadata: Metadata = {
  title: 'Free Online JWT Decoder',
  description: 'Inspect a signed token with this free online JWT decoder in your browser; read its header and claims without verifying signatures or sending token data.',
  alternates: { canonical: '/tools/jwt-decoder' },
};

export default function JwtDecoderPage() {
  return <JwtDecoder />;
}
