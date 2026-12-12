import type { Metadata } from 'next';
import './styles.css';
export const metadata: Metadata = { title: 'Knowledge Library · English Academy V6', description: 'أكاديمية شخصية لتعلم اللغة الإنجليزية من B1 إلى C1.' };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning><body>{children}</body></html>;
}
