'use client';

import { Bell, Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useSidebar } from '@/components/ui/sidebar';

import useProfileStore from '@/store/profile/useProfileStore';

import { ListMenu } from '@/constant/list_menu';
import { SingleMenu } from '@/helpers/utils/side_menu/menu';

interface BreadcrumbSegment {
  label: string;
  href: string;
  isLast: boolean;
}

function generateBreadcrumbs(
  pathname: string,
  translate: (key: string) => string,
): BreadcrumbSegment[] {
  const segments: BreadcrumbSegment[] = [];
  const pathParts = pathname.split('/').filter(Boolean);

  if (pathParts.length === 0) {
    return [
      {
        label: translate('menu.dashboard') || 'Dashboard',
        href: '/',
        isLast: true,
      },
    ];
  }

  // Add Dashboard as first item
  segments.push({
    label: translate('menu.dashboard') || 'Dashboard',
    href: '/',
    isLast: false,
  });

  // Helper to find menu item by path
  function findMenuItem(
    items: SingleMenu[],
    targetPath: string,
  ): SingleMenu | null {
    for (const item of items) {
      if (item.path === targetPath) {
        return item;
      }
      if (item.sub_menu) {
        const found = findMenuItem(item.sub_menu, targetPath);
        if (found) return found;
      }
    }
    return null;
  }

  // Helper to find parent menu
  function findParentMenu(
    items: SingleMenu[],
    targetPath: string,
    parent: SingleMenu | null = null,
  ): SingleMenu | null {
    for (const item of items) {
      if (item.path === targetPath) {
        return parent;
      }
      if (item.sub_menu) {
        const found = findParentMenu(item.sub_menu, targetPath, item);
        if (found) return found;
      }
    }
    return null;
  }

  // Build path progressively and find labels from menu
  let currentPath = '';
  for (let i = 0; i < pathParts.length; i++) {
    currentPath += `/${pathParts[i]}`;
    const isLast = i === pathParts.length - 1;

    // Try to find this path in menu
    const menuItem = findMenuItem(ListMenu, currentPath);

    if (menuItem) {
      // Check if we need to add parent first
      const parent = findParentMenu(ListMenu, currentPath);
      if (parent && !segments.find(s => s.href === parent.path)) {
        segments.push({
          label: translate(parent.label) || parent.label,
          href: parent.path,
          isLast: false,
        });
      }

      segments.push({
        label: translate(menuItem.label) || menuItem.label,
        href: currentPath,
        isLast,
      });
    } else {
      // Fallback: format path segment as title
      const formattedLabel = pathParts[i]
        .split(/[-_]/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      segments.push({
        label: formattedLabel,
        href: currentPath,
        isLast,
      });
    }
  }

  // Mark last item
  if (segments.length > 0) {
    segments.forEach((seg, idx) => {
      seg.isLast = idx === segments.length - 1;
    });
  }

  return segments;
}

export default function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { toggleSidebar } = useSidebar();

  const breadcrumbs = generateBreadcrumbs(pathname, t);

  // User profile
  const profile = useProfileStore(s => s.profile);
  const [initials, setInitials] = useState('A');

  useEffect(() => {
    const name = profile?.fullname || profile?.username || '';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const a = parts[0]?.[0] ?? 'A';
    const b = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
    setInitials((a + b).toUpperCase());
  }, [profile]);

  return (
    <header
      className='bg-kop-panel border border-kop-stroke rounded-lg px-3 py-2 mt-2 mb-2 mx-2 flex items-center gap-3 min-h-[48px]'
      style={{ boxShadow: '0 10px 28px rgba(2,6,23,0.08)' }}
    >
      {/* Hamburger toggle */}
      <button
        aria-label='Toggle Sidebar'
        onClick={() => toggleSidebar()}
        className='p-1.5 rounded-md text-kop-tebal hover:bg-[var(--color-background)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--true-bool)]'
      >
        <Menu className='w-5 h-5 text-kop-tebal' strokeWidth={1.6} />
      </button>

      {/* Breadcrumbs */}
      <div className='flex-1'>
        <div
          className='inline-flex items-center gap-2 px-2.5 py-1 rounded-lg'
          style={{
            backgroundColor: 'var(--color-background-panel)',
          }}
        >
          <Breadcrumb>
            <BreadcrumbList className='text-[12.5px]'>
              {breadcrumbs.map((segment, index) => (
                <BreadcrumbItem
                  key={segment.href}
                  className={index === 0 ? 'hidden md:block' : ''}
                >
                  {index > 0 && (
                    <BreadcrumbSeparator className='hidden md:block text-kop-tipis opacity-60' />
                  )}
                  {segment.isLast ? (
                    <BreadcrumbPage className='font-medium text-kop-tebal'>
                      {segment.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      href={segment.href}
                      className='text-kop-standar transition-colors hover:text-[var(--color-side-bar)] hover:underline underline-offset-2'
                    >
                      {segment.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      {/* Right side: Notification bell + Avatar */}
      <div className='flex items-center gap-3'>
        {/* Notification bell */}
        <button
          aria-label='Notifications'
          onClick={() => router.push('/notifications')}
          className='relative p-1.5 rounded-md text-kop-standar hover:bg-[var(--color-background)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--true-bool)]'
        >
          <Bell className='w-[18px] h-[18px]' strokeWidth={1.4} />
        </button>

        {/* Avatar */}
        <button
          aria-label='Account'
          onClick={() => router.push('/users/profile')}
          className='w-8 h-8 rounded-full bg-cover bg-center ring-1 ring-black/[0.06] dark:ring-white/[0.10] hover:ring-2 hover:ring-[var(--true-bool)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--true-bool)] flex items-center justify-center text-kop-tebal text-sm font-semibold'
          style={
            profile?.image_url
              ? { backgroundImage: `url(${profile.image_url})` }
              : { backgroundColor: 'var(--overlay)' }
          }
        >
          {!profile?.image_url && initials}
        </button>
      </div>
    </header>
  );
}
