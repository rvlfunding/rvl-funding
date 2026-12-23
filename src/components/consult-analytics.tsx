'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function ConsultAnalytics() {
  const path = usePathname();
  useEffect(() => { window.dispatchEvent(new Event('rvl-route')); }, [path]);
  return <Script src="/rvl-2027/assets/consult.js" strategy="afterInteractive" />;
}
