import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';
import { AppProviders } from '../Hooks/UseContext/AppProviders';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'غِـيَـار | متجر قطع غيار السيارات',
  description:
    'متجر غيار لقطع غيار السيارات الأصلية والبديلة بأسعار تنافسية وضمان التوافق وتوصيل سريع لجميع المحافظات.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-sans antialiased bg-[#F4F4F5] text-[#18181B] min-h-screen">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
