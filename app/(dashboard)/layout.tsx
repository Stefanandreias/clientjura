import type { Metadata } from 'next';
import Sidebar from '@/components/dashboard/Sidebar';
import Header from "@/components/global/Header";

// Privater Bereich: nicht indexieren (keine öffentliche SEO-Seite).
export const metadata: Metadata = {
  title: 'Mein Konto',
  description: 'Verwalten Sie Ihre Kontoeinstellungen und Termine.',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="bg-transparent max-w-7xl mx-auto flex gap-4 w-full p-0 md:p-6 lg:p-20">
          {/* Sidebar - vizibil doar pe desktop */}
          <div className="hidden lg:block">
            <Sidebar />
          </div>
          <div className="w-full">
            {children}
          </div>

      </main>
    </>
  );
}