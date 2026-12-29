import type { Metadata } from 'next';
import JwtDecoder from '@/components/tools/JwtDecoder';

export const metadata: Metadata = {
  title: 'Free Online JWT Decoder',
  description: 'Inspect a signed token with this free online JWT decoder in your browser; read its header and claims without verifying signatures or sending token data.',
  alternates: { canonical: '/tools/jwt-decoder' },
  openGraph: {
    title: 'Free Online JWT Decoder',
    description: 'Inspect a signed token in your browser without sending token data.',
    url: '/tools/jwt-decoder',
    images: [{ url: '/images/tools/jwt-decoder.png', width: 1200, height: 630, alt: 'JWT Decoder' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/tools/jwt-decoder.png'] },
};

export default function JwtDecoderPage() {
  return <JwtDecoder />;
}
