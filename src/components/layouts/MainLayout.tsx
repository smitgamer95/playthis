import type { ReactNode } from 'react';
import Navbar from './Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-14">
        {children}
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        By SRP Studios
      </footer>
    </div>
  );
}
