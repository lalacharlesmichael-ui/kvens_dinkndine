import type { Metadata } from 'next';
import './globals.css';
import { PickleProvider } from '../lib/store/pickleStore';

export const metadata: Metadata = {
  title: 'KVENZ PLACE Pickleball Court | Court Booking, Open Play & Tournament Management Platform',
  description: 'The complete pickleball facility management platform. Reserve courts, join open play sessions, track DUPR rankings, and view live tournament brackets.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full bg-slate-950 text-slate-100 antialiased selection:bg-[#ccff00] selection:text-slate-950">
      <body className="min-h-full flex flex-col bg-slate-950">
        <PickleProvider>
          {children}
        </PickleProvider>
      </body>
    </html>
  );
}
