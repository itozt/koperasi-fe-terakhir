'use client';

import {
  BadgeCheck,
  Building2,
  ChevronRight,
  ChevronsUpDown,
  Home,
  Languages,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconType } from 'react-icons';
import { useDispatch } from 'react-redux';

import { useAuth } from '@/hooks/auth/useAuth';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import useProfileStore from '@/store/profile/useProfileStore';
import { toggleTheme } from '@/store/themeConfigSlice';

import { ListMenu } from '@/constant/list_menu';
import { SingleMenu } from '@/helpers/utils/side_menu/menu';

// ============================================================================
// CONSTANTS
// ============================================================================

const STORAGE_KEYS = {
  LANGUAGE: 'erp_language',
} as const;

// ============================================================================
// INTERNATIONALIZATION SYSTEM
// ============================================================================

type Language = 'en' | 'id';

interface Translations {
  dashboard: string;
  modules: string;
  profile: string;
  language: string;
  theme: string;
  logout: string;
  erp: string;
  enterprise: string;
  lightMode: string;
  darkMode: string;
  noTenantSelected: string;
  noTenant: string;
  portalScope: string;
}

const translations: Record<Language, Translations> = {
  en: {
    dashboard: 'Dashboard',
    modules: 'Modules',
    profile: 'Profile',
    language: 'Language',
    theme: 'Theme',
    logout: 'Log out',
    erp: 'ERP',
    enterprise: 'Koperasi',
    lightMode: 'Light',
    darkMode: 'Dark',
    noTenantSelected: 'No tenant selected',
    noTenant: 'No tenant',
    portalScope: 'Portal Scope',
  },
  id: {
    dashboard: 'Beranda',
    modules: 'Modul',
    profile: 'Profil',
    language: 'Bahasa',
    theme: 'Tema',
    logout: 'Keluar',
    erp: 'ERP',
    enterprise: 'Koperasi',
    lightMode: 'Terang',
    darkMode: 'Gelap',
    noTenantSelected: 'Tenant tidak terpilih',
    noTenant: 'Tenant tidak tersedia',
    portalScope: 'Lingkup Portal',
  },
};

function useLanguageSystem() {
  const { i18n, t: translate } = useTranslation();
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language;
    if (storedLang && (storedLang === 'en' || storedLang === 'id')) {
      setLanguageState(storedLang);
      i18n.changeLanguage(storedLang);
    } else if (i18n.language === 'en' || i18n.language === 'id') {
      setLanguageState(i18n.language);
    }
  }, [i18n]);

  useEffect(() => {
    if (i18n.language === 'en' || i18n.language === 'id') {
      setLanguageState(i18n.language);
    }
  }, [i18n.language]);

  const setLanguage = useCallback(
    (lang: Language) => {
      setLanguageState(lang);
      i18n.changeLanguage(lang);
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
      const date = new Date();
      date.setTime(date.getTime() + 365 * 24 * 60 * 60 * 1000);
      document.cookie = `i18nextLng=${lang}; expires=${date.toUTCString()}; path=/`;
    },
    [i18n],
  );

  const toggleLanguage = useCallback(() => {
    const newLang = language === 'en' ? 'id' : 'en';
    setLanguage(newLang);
  }, [language, setLanguage]);

  const t = translations[language];

  return { language, setLanguage, toggleLanguage, t, translate, mounted };
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

function UserAvatar({
  name,
  avatar,
  className = '',
}: {
  name: string;
  avatar?: string | null;
  className?: string;
}) {
  const initials = name
    ? name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className={`rounded-lg object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-semibold ${className}`}
    >
      {initials}
    </div>
  );
}

// ============================================================================
// MENU ITEM COMPONENTS
// ============================================================================

interface MenuItemProps {
  item: SingleMenu;
  isActive: (path: string) => boolean;
  translate: (key: string) => string;
  uniqueKey: string;
}

function MenuItemLink({
  item,
  isActive,
  translate,
}: Omit<MenuItemProps, 'uniqueKey'>) {
  const active = isActive(item.path);
  const IconComponent = item.icon as IconType;

  return (
    <SidebarMenuItem>
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarMenuButton
            asChild
            isActive={active}
            className={
              active
                ? 'font-medium'
                : ''
            }
          >
            <Link href={item.path} className='flex w-full items-center gap-2'>
              {IconComponent && (
                <IconComponent
                  className={`size-[18px] shrink-0 text-sidebar-primary`}
                />
              )}
              <span className='flex-1 truncate text-left text-[#FFFFFF]'>
                {translate(item.label)}
              </span>
            </Link>
          </SidebarMenuButton>
        </TooltipTrigger>
        <TooltipContent side='right' sideOffset={12}>
          {translate(item.label)}
        </TooltipContent>
      </Tooltip>
    </SidebarMenuItem>
  );
}

function MenuItemDropdown({
  item,
  isActive,
  translate,
  uniqueKey,
}: MenuItemProps) {
  const pathname = usePathname();
  const isAnyChildActive =
    item.sub_menu?.some(
      sub =>
        pathname.startsWith(sub.path) ||
        sub.sub_menu?.some(subsub => pathname.startsWith(subsub.path)),
    ) ?? false;

  const IconComponent = item.icon as IconType;

  return (
    <Collapsible
      asChild
      defaultOpen={isAnyChildActive}
      className='group/collapsible'
    >
      <SidebarMenuItem>
        <Tooltip>
          <TooltipTrigger asChild>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                className={
                  isAnyChildActive
                    ? 'font-medium'
                    : ''
                }
              >
                {IconComponent && (
                  <IconComponent
                    className='size-[18px] text-sidebar-primary'
                  />
                )}
                <span className='flex-1 truncate text-left text-[#FFFFFF]'>
                  {translate(item.label)}
                </span>
                <ChevronRight className='ml-auto size-4 shrink-0 text-[#FFFFFF]/70 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden' />
              </SidebarMenuButton>
            </CollapsibleTrigger>
          </TooltipTrigger>
          <TooltipContent side='right' sideOffset={12}>
            {translate(item.label)}
          </TooltipContent>
        </Tooltip>
        <CollapsibleContent>
          <SidebarMenuSub className='ml-2.5 border-l border-sidebar-border mr-0'>
            {item.sub_menu
              ?.filter(sub => sub.available !== false)
              .map((subItem, index) => (
                <SubMenuItem
                  key={`${uniqueKey}-sub-${index}-${subItem.label}`}
                  item={subItem}
                  isActive={isActive}
                  translate={translate}
                  uniqueKey={`${uniqueKey}-sub-${index}`}
                />
              ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

function SubMenuItem({ item, isActive, translate, uniqueKey }: MenuItemProps) {
  const active = isActive(item.path);

  if (item.has_sub_menu && item.sub_menu && item.sub_menu.length > 0) {
    return (
      <Collapsible asChild className='group/sub-collapsible'>
        <SidebarMenuSubItem>
          <Tooltip>
            <TooltipTrigger asChild>
              <CollapsibleTrigger asChild>
                <SidebarMenuSubButton>
                  <span className='flex-1 truncate text-left text-[#FFFFFF]'>
                    {translate(item.label)}
                  </span>
                  <ChevronRight className='ml-auto size-3 shrink-0 text-[#FFFFFF]/70 transition-transform duration-200 group-data-[state=open]/sub-collapsible:rotate-90' />
                </SidebarMenuSubButton>
              </CollapsibleTrigger>
            </TooltipTrigger>
            <TooltipContent side='right' sideOffset={12}>
              {translate(item.label)}
            </TooltipContent>
          </Tooltip>
          <CollapsibleContent>
            <SidebarMenuSub className='ml-2.5 border-l border-sidebar-border'>
              {item.sub_menu
                .filter(sub => sub.available !== false)
                .map((subItem, index) => (
                  <SubMenuItem
                    key={`${uniqueKey}-nested-${index}-${subItem.label}`}
                    item={subItem}
                    isActive={isActive}
                    translate={translate}
                    uniqueKey={`${uniqueKey}-nested-${index}`}
                  />
                ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuSubItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuSubItem>
      <Tooltip>
        <TooltipTrigger asChild>
          <SidebarMenuSubButton
            asChild
            isActive={active}
            className={
              active
                ? 'font-medium'
                : ''
            }
          >
            <Link href={item.path}>
              <span className='flex-1 truncate text-left text-[#FFFFFF]'>
                {translate(item.label)}
              </span>
            </Link>
          </SidebarMenuSubButton>
        </TooltipTrigger>
        <TooltipContent side='right' sideOffset={12}>
          {translate(item.label)}
        </TooltipContent>
      </Tooltip>
    </SidebarMenuSubItem>
  );
}

// ============================================================================
// APP SIDEBAR COMPONENT
// ============================================================================

export function AppSidebar() {
  const pathname = usePathname();
  const { isMobile } = useSidebar();
  const dispatch = useDispatch();
  const { setTheme, theme, systemTheme } = useTheme();
  const { language, toggleLanguage, t, translate, mounted } =
    useLanguageSystem();

  // User Data
  const { currentTenant, sessionData, isLoading } = useAuth();
  const profile = useProfileStore(s => s.profile);
  const signOut = useProfileStore(s => s.signOut);

  const userData = {
    name: profile?.fullname || profile?.username || 'User',
    email: profile?.email || 'user@example.com',
    avatar: profile?.image_url || null,
  };

  const isActive = (url: string) => {
    if (url === '/') {
      return pathname === '/' || pathname === '';
    }
    // Exact match or sub-path match (e.g. /users matches /users/1 but not /users-log)
    return pathname === url || pathname.startsWith(`${url}/`);
  };

  // eslint-disable-next-line no-console
  console.log('[debug erp] Sidebar rendering with tenant:', currentTenant);

  const isDark =
    theme === 'dark' || (theme === 'system' && systemTheme === 'dark');

  const handleThemeToggle = () => {
    const newTheme = isDark ? 'light' : 'dark';
    setTheme(newTheme);
    dispatch(toggleTheme(newTheme));
  };

  // Recursive function to filter available menu items
  const filterAvailableMenus = useCallback(
    (menus: SingleMenu[]): SingleMenu[] => {
      return menus
        .map(menu => {
          // If explicitly unavailable, return null to filter it out
          if (menu.available === false) return null;

          // If it has sub-menus, recurse
          if (menu.sub_menu && menu.sub_menu.length > 0) {
            const filteredSubMenus = filterAvailableMenus(menu.sub_menu);

            // If all sub-menus are filtered out, hide this parent menu
            if (filteredSubMenus.length === 0) {
              return null;
            }

            // Return a new menu object with the filtered sub-menus
            return { ...menu, sub_menu: filteredSubMenus };
          }

          // If it's a leaf node (no sub-menus) and available is true, keep it
          return menu;
        })
        .filter((item): item is SingleMenu => item !== null);
    },
    [],
  );

  // Filter available menu items
  const availableMenuItems = filterAvailableMenus(ListMenu);

  return (
    <Sidebar
      collapsible='icon'
      className='border-r-0'
      style={{
        backgroundImage: 'linear-gradient(180deg, var(--color-side-bar), var(--sidebar-grad-to))',
      }}
    >
      {/* HEADER */}
      {/* HEADER — Koperasi Logo */}
      <SidebarHeader className='flex-row h-14 border-b border-sidebar-border px-3 py-2 group-data-[collapsible=icon]:px-0'>
        <div className='flex items-center gap-2 w-full group-data-[collapsible=icon]:justify-center'>
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarMenuButton
                size='lg'
                className='hover:bg-sidebar-accent w-full p-0 h-auto group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center'
                asChild
              >
                <Link href='/'>
                  <Image
                    src='/images/logo-koperasi.png'
                    alt='Koperasi'
                    width={36}
                    height={36}
                    className='size-9 rounded-full object-cover shrink-0'
                    priority
                  />
                  <div className='grid flex-1 text-left text-sm leading-tight ml-2 group-data-[collapsible=icon]:hidden'>
                    <span className='truncate font-bold text-[#FFFFFF]'>
                      Koperasi
                    </span>
                    <span className='truncate text-xs text-sidebar-primary'>
                      {t.enterprise}
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </TooltipTrigger>
            <TooltipContent side='right' sideOffset={12}>
              Koperasi {t.enterprise}
            </TooltipContent>
          </Tooltip>
        </div>
      </SidebarHeader>

      {/* CONTENT */}
      {/* TENANT INFO — Below header, above nav */}
      {!isLoading && (
        <div className='mx-3 mt-2 mb-0.5 flex items-center gap-2 rounded-lg p-2 bg-white/[0.08] border border-white/[0.12] group-data-[collapsible=icon]:mx-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1.5'>
          <div className='flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/[0.15]'>
            <Building2 className='h-4 w-4 text-sidebar-primary' />
          </div>
          <div className='grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden min-w-0'>
            <span className='truncate text-[11.5px] font-bold text-[#FFFFFF]'>
              {currentTenant?.tenant_slug?.replace(/-/g, ' ') || t.noTenant}
            </span>
            <span className='truncate text-[10px] text-[#FFFFFF]/70'>
              {currentTenant ? (sessionData?.roles?.[0] || 'Member') : t.portalScope}
            </span>
          </div>
        </div>
      )}

      <SidebarContent className='px-2 py-1.5 group-data-[collapsible=icon]:px-0'>
        {/* Dashboard */}
        <SidebarGroup>
          <SidebarGroupLabel className='text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF]/50 px-2'>
            {t.dashboard}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive('/')}
                      className={
                        isActive('/')
                          ? 'font-medium'
                          : ''
                      }
                    >
                      <Link href='/'>
                        <Home className='size-[18px] text-sidebar-primary' />
                        <span className='text-[#FFFFFF]'>{t.dashboard}</span>
                      </Link>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  <TooltipContent side='right' sideOffset={12}>
                    {t.dashboard}
                  </TooltipContent>
                </Tooltip>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Modules */}
        <SidebarGroup>
          <SidebarGroupLabel className='text-[10px] font-semibold uppercase tracking-wider text-[#FFFFFF]/50 px-2'>
            {t.modules}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {availableMenuItems.map((item, index) => {
                const uniqueKey = `menu-${index}-${item.label}`;
                if (item.has_sub_menu && item.sub_menu) {
                  return (
                    <MenuItemDropdown
                      key={uniqueKey}
                      item={item}
                      isActive={isActive}
                      translate={translate}
                      uniqueKey={uniqueKey}
                    />
                  );
                }
                return (
                  <MenuItemLink
                    key={uniqueKey}
                    item={item}
                    isActive={isActive}
                    translate={translate}
                  />
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />

      <SidebarFooter className='gap-2 p-2 px-3 border-t border-sidebar-border'>
        <SidebarMenu className='group-data-[collapsible=icon]:mt-2'>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size='lg'
                  className='group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center'
                >
                  <UserAvatar
                    name={userData.name}
                    avatar={userData.avatar}
                    className='size-8 shrink-0 text-xs'
                  />
                  <div className='grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden'>
                    <span className='truncate font-semibold text-[#FFFFFF]'>
                      {userData.name}
                    </span>
                    <span className='truncate text-xs text-[#FFFFFF]/70'>
                      {userData.email}
                    </span>
                  </div>
                  <ChevronsUpDown className='ml-auto size-4 text-[#FFFFFF]/50 group-data-[collapsible=icon]:hidden' />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className='w-[--radix-dropdown-menu-trigger-width] min-w-64 rounded-xl border border-sidebar-border bg-sidebar text-[#FFFFFF] p-1.5 shadow-lg [&_*]:!text-[#FFFFFF]'
                side={isMobile ? 'bottom' : 'right'}
                align='end'
                sideOffset={12}
              >
                {/* User Info */}
                <DropdownMenuLabel className='p-0 font-normal'>
                  <div className='flex items-center gap-3 rounded-lg bg-sidebar-accent px-3 py-3'>
                    <UserAvatar
                      name={userData.name}
                      avatar={userData.avatar}
                      className='size-10 text-sm'
                    />
                    <div className='grid flex-1 text-left leading-tight'>
                      <span className='font-semibold text-sidebar-foreground'>
                        {userData.name}
                      </span>
                      <div className='flex flex-col gap-0.5'>
                        <span className='text-xs text-sidebar-foreground/70'>
                          {userData.email}
                        </span>
                        <div className='mt-0.5 flex items-center gap-1'>
                          <div
                            className={`h-1 w-1 rounded-full ${
                              currentTenant?.tenant_slug
                                ? 'bg-emerald-500'
                                : 'bg-sidebar-foreground/30'
                            }`}
                          />
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              currentTenant?.tenant_slug
                                ? 'text-sidebar-primary'
                                : 'text-sidebar-foreground/50'
                            }`}
                          >
                            {currentTenant?.tenant_slug || t.noTenantSelected}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator className='my-1.5' />

                <DropdownMenuGroup>
                  {/* Profile */}
                  <Link href='/users/profile'>
                    <DropdownMenuItem className='cursor-pointer rounded-lg px-3 py-2 text-sidebar-foreground focus:bg-sidebar-accent focus:text-sidebar-accent-foreground'>
                      <BadgeCheck className='mr-2 size-4 text-sidebar-foreground/70' />
                      <span>{t.profile}</span>
                    </DropdownMenuItem>
                  </Link>

                  {/* Language */}
                  <DropdownMenuItem
                    onClick={toggleLanguage}
                    className='cursor-pointer rounded-lg px-3 py-2 text-sidebar-foreground focus:bg-sidebar-accent focus:text-sidebar-accent-foreground'
                  >
                    <Languages className='mr-2 size-4 text-sidebar-foreground/70' />
                    <span className='flex-1'>{t.language}</span>
                    <span className='rounded bg-sidebar-accent px-1.5 py-0.5 text-xs font-medium text-sidebar-accent-foreground'>
                      {language.toUpperCase()}
                    </span>
                  </DropdownMenuItem>

                  {/* Theme */}
                  <DropdownMenuItem
                    onClick={handleThemeToggle}
                    className='cursor-pointer rounded-lg px-3 py-2 text-sidebar-foreground focus:bg-sidebar-accent focus:text-sidebar-accent-foreground'
                  >
                    {mounted && isDark ? (
                      <Moon className='mr-2 size-4 text-sidebar-primary' />
                    ) : (
                      <Sun className='mr-2 size-4 text-amber-500' />
                    )}
                    <span className='flex-1'>{t.theme}</span>
                    <span className='rounded bg-sidebar-accent px-1.5 py-0.5 text-xs font-medium text-sidebar-accent-foreground'>
                      {mounted ? (isDark ? t.darkMode : t.lightMode) : '...'}
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className='my-1.5' />

                {/* Logout */}
                <DropdownMenuItem
                  onClick={() => signOut()}
                  className='cursor-pointer rounded-lg px-3 py-2 text-red-500 focus:bg-red-500/10 focus:text-red-600'
                >
                  <LogOut className='mr-2 size-4' />
                  <span>{t.logout}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default AppSidebar;
