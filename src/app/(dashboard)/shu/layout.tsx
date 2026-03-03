'use client'

import { ShuProvider } from '@/components/apps/shu/shared/ShuContext'

export default function ShuLayout({ children }: { children: React.ReactNode }) {
  return <ShuProvider>{children}</ShuProvider>
}
