import type { NextConfig } from 'next';

const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (key && !key.startsWith('sb_publishable_')) {
  throw new Error('For NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY use an sb_publishable_ key. Never put a private key in a NEXT_PUBLIC variable.');
}
const config: NextConfig = {
  output: 'export',
  devIndicators: false,
  images: { unoptimized: true },
};
export default config;
