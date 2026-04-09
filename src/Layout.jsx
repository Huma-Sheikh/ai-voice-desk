import React, { useEffect, useState } from 'react';
import { LanguageProvider } from '@/components/LanguageContext';

export default function Layout({ children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <LanguageProvider>
      {children}
    </LanguageProvider>
  );
}