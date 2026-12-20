import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '../Hooks/UseContext/AppProviders';
import { ReduxProvider } from '../store/ReduxProvider';

export const metadata: Metadata = {
  title: 'رُوَاق المفروشات | RIWAQ Furniture — متجر الأثاث والمفروشات المتكامل',
  description:
    'منصة رُوَاق الرائدة للمفروشات والأثاث المنزلي والمكتبي الفاخر وتجهيز المشاريع. تسوّق غرف النوم، الكنب والمجالس، طاولات الطعام، والمطابخ بضمان شامل وتوصيل وتركيب لجميع المحافظات.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-[#FAF8F5] text-[#14171F] antialiased">
        <AppProviders>
          <ReduxProvider>{children}</ReduxProvider>
        </AppProviders>
      </body>
    </html>
  );
}
