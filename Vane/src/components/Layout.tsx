'use client';

import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const Layout = ({
  children,
  sidebarWidth = 56,
}: {
  children: React.ReactNode;
  sidebarWidth?: number;
}) => {
  const pathname = usePathname();
  const isChat = pathname === '/' || pathname.startsWith('/c');

  return (
    <main
      className="bg-base min-h-screen transition-[padding-left] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] lg:pl-[var(--sidebar-width)]"
      style={{ '--sidebar-width': `${sidebarWidth}px` } as React.CSSProperties}
    >
      <div className={cn("h-full", isChat ? "w-full" : "max-w-screen-lg lg:mx-auto mx-4")}>
        {children}
      </div>
    </main>
  );
};

export default Layout;
