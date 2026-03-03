'use client';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const ContentAnimation = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname() || '/';
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setEntered(false);
    const t = window.setTimeout(() => setEntered(true), 0);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return (
    <div
      key={pathname}
      className={
        'h-full min-h-0 min-w-0 flex flex-col transition-all duration-200 ease-out px-1 md:px-2 pb-3 ' +
        (entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1')
      }
    >
      {children}
    </div>
  );
};

export default ContentAnimation;
