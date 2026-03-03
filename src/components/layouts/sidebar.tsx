'use client';
import { ChevronDown, Grid, Minus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';

import MenuItem from '@/components/layouts/menu-item';

import { IRootState } from '@/store';
import { toggleSidebar } from '@/store/themeConfigSlice';

import { ListMenu } from '@/constant/list_menu';
import { SingleMenu } from '@/helpers/utils/side_menu/menu';

const Sidebar = () => {
  const dispatch = useDispatch();
  const { t } = getTranslation();

  const [currentMenu, setCurrentMenu] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  // pathname is intentionally unused, keeping for potential future use
  const _pathname = usePathname();
  const themeConfig = useSelector((state: IRootState) => state.themeConfig);
  const semidark = useSelector(
    (state: IRootState) => state.themeConfig.semidark,
  );
  // const { data: permissionList } = useGetPermissionByToken();
  const [pageListMenu, setPageListMenu] = useState(ListMenu);
  const [openMenus, setOpenMenus] = useState<string[]>([]);
  const customToggleMenu = (label: string) => {
    setCurrentMenu(prevMenu => (prevMenu === label ? '' : label));
  };

  // const checkModuleAvailability = (
  //   permissionArray: PermissionProperty[],
  //   code: string,
  // ): boolean => {
  // const checkModule = permissionArray.find(
  //   (item: PermissionProperty) => item.Router.module === code,
  // );

  // return checkModule ? true : false;
  //   return true;
  // };

  useEffect(() => {
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]',
    );
    if (selector) {
      selector.classList.add('active');

      const ul: Element | null = selector.closest('ul.sub-menu');

      if (ul) {
        const menuItem: Element | null = ul.closest('li.menu');
        if (menuItem) {
          const nodeList: NodeList = menuItem.querySelectorAll('.nav-link');
          if (nodeList.length > 0) {
            const ele: Element = nodeList[0] as Element;
            setTimeout(() => {
              ele?.classList.add('active');
            });
          }
        }
      }
    }
  }, []);
  const sidebarRef = useRef(themeConfig.sidebar);

  useEffect(() => {
    sidebarRef.current = themeConfig.sidebar;
  }, [themeConfig.sidebar]);

  useEffect(() => {
    setActiveRoute();
    if (window.innerWidth < 1024 && sidebarRef.current) {
      dispatch(toggleSidebar());
    }
  }, [dispatch]);

  useEffect(() => {
    if (
      // permissionList !== undefined &&
      isLoading
    ) {
      const listMenuTemp = [...pageListMenu];

      const parsedHref = window.location.href.split('/');

      listMenuTemp.map(menu => {
        menu.available = true;
        //   menu.available = checkModuleAvailability(
        //     [...permissionList.data],
        //     menu.code || '',
        //   );

        if (parsedHref[3] !== 'profile') {
          // if (!menu.available && `/${parsedHref[3]}` === menu.path) {
          //   window.location.href = '/';
          // }

          const checkSubmoduleAvailability = (
            submodule: SingleMenu,
          ): boolean => {
            if (submodule.sub_menu) {
              // let is_sub_menu_present = false;
              submodule.sub_menu.map(item => {
                // const result = checkSubmoduleAvailability(item);
                checkSubmoduleAvailability(item); // delete this if integrated
                // if (result) is_sub_menu_present = true;
              });
              // if (is_sub_menu_present) {
              submodule.available = true;
              //   return true;
              // }
            } else if (submodule.code) {
              // const checkModule = permissionList.data.find(
              //   (item: PermissionProperty) =>
              //     item.Router.router === submodule.code,
              // );
              // if (checkModule) {
              submodule.available = true;
              //   return true;
              // }
            }
            return false;
          };

          checkSubmoduleAvailability(menu);
        }
      });

      setPageListMenu(listMenuTemp);
      setIsLoading(false);
    }
  }, [isLoading, setIsLoading, pageListMenu]);

  const setActiveRoute = () => {
    const allLinks = document.querySelectorAll('.sidebar ul a.active');
    for (let i = 0; i < allLinks.length; i++) {
      const element = allLinks[i];
      element?.classList.remove('active');
    }
    const selector = document.querySelector(
      '.sidebar ul a[href="' + window.location.pathname + '"]',
    );
    selector?.classList.add('active');
  };

  return (
    <div className={semidark ? 'dark' : ''}>
      <nav
        className={`sidebar fixed bottom-0 top-0 z-50 h-full min-h-screen w-[260px] shadow-[5px_0_25px_0_rgba(94,92,154,0.1)] transition-all duration-300 ${
          semidark ? 'text-white-dark' : ''
        }`}
      >
        <div className='h-full bg-white dark:bg-black'>
          <div className='flex items-center justify-between px-4 py-3'>
            <Link href='/' className='main-logo flex shrink-0 items-center'>
              <Image
                className='ml-[5px] w-8 flex-none'
                src='/favicon/favicon-32x32.png'
                alt='logo'
                width={32}
                height={32}
                unoptimized
              />
              <span className='dark:text-white-light align-middle text-2xl font-semibold lg:inline ltr:ml-1.5 rtl:mr-1.5'>
                ERP
              </span>
            </Link>

            <button
              type='button'
              className='collapse-icon dark:text-white-light dark:hover:bg-dark-light/10 flex h-8 w-8 items-center rounded-full transition duration-300 hover:bg-gray-500/10 rtl:rotate-180'
              onClick={() => dispatch(toggleSidebar())}
            >
              <ChevronDown className='m-auto rotate-90' />
            </button>
          </div>
          <PerfectScrollbar className='relative h-[calc(100vh-80px)]'>
            <ul className='relative space-y-0.5 p-4 py-0 font-semibold'>
              <li className='menu nav-item'>
                <a
                  href='/'
                  className={`nav-link group w-full ${
                    currentMenu === 'dashboard' ? 'active' : ''
                  }`}
                >
                  <div className='flex items-center'>
                    <Grid className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('dashboard')}
                    </span>
                  </div>
                </a>
              </li>

              <h2 className='bg-white-light/30 dark:bg-dark -mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase dark:bg-opacity-[0.08]'>
                <Minus className='hidden h-5 w-4 flex-none' />
                <span>{t('modules')}</span>
              </h2>

              {!isLoading &&
                pageListMenu?.map((menu, index) => (
                  <MenuItem
                    key={`${menu.label}-${index}`}
                    menu={menu}
                    currentMenu={currentMenu}
                    toggleMenu={customToggleMenu}
                    openMenus={openMenus}
                    setOpenMenus={setOpenMenus}
                  />
                ))}
              {/* <h2 className='bg-white-light/30 dark:bg-dark -mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase dark:bg-opacity-[0.08]'>
                <IconMinus className='hidden h-5 w-4 flex-none' />
                <span>{t('user_interface')}</span>
              </h2>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'component' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('component')}
                >
                  <div className='flex items-center'>
                    <Component className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('components')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'component'
                        ? '-rotate-90 rtl:rotate-90'
                        : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'component' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/components/tabs'>{t('tabs')}</Link>
                    </li>
                    <li>
                      <Link href='/components/accordions'>
                        {t('accordions')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/modals'>{t('modals')}</Link>
                    </li>
                    <li>
                      <Link href='/components/cards'>{t('cards')}</Link>
                    </li>
                    <li>
                      <Link href='/components/carousel'>{t('carousel')}</Link>
                    </li>
                    <li>
                      <Link href='/components/countdown'>{t('countdown')}</Link>
                    </li>
                    <li>
                      <Link href='/components/counter'>{t('counter')}</Link>
                    </li>
                    <li>
                      <Link href='/components/sweetalert'>
                        {t('sweet_alerts')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/timeline'>{t('timeline')}</Link>
                    </li>
                    <li>
                      <Link href='/components/notifications'>
                        {t('notifications')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/media-object'>
                        {t('media_object')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/list-group'>
                        {t('list_group')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/pricing-table'>
                        {t('pricing_tables')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/components/lightbox'>{t('lightbox')}</Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'element' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('element')}
                >
                  <div className='flex items-center'>
                    <Layers className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('elements')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'element'
                        ? '-rotate-90 rtl:rotate-90'
                        : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'element' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/elements/alerts'>{t('alerts')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/avatar'>{t('avatar')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/badges'>{t('badges')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/breadcrumbs'>
                        {t('breadcrumbs')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/elements/buttons'>{t('buttons')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/buttons-group'>
                        {t('button_groups')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/elements/color-library'>
                        {t('color_library')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/elements/dropdown'>{t('dropdown')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/infobox'>{t('infobox')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/jumbotron'>{t('jumbotron')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/loader'>{t('loader')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/pagination'>{t('pagination')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/popovers'>{t('popovers')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/progress-bar'>
                        {t('progress_bar')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/elements/search'>{t('search')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/tooltips'>{t('tooltips')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/treeview'>{t('treeview')}</Link>
                    </li>
                    <li>
                      <Link href='/elements/typography'>{t('typography')}</Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <li className='menu nav-item'>
                <Link href='/charts' className='group'>
                  <div className='flex items-center'>
                    <BarChart3 className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('charts')}
                    </span>
                  </div>
                </Link>
              </li>

              <li className='menu nav-item'>
                <Link href='/widgets' className='group'>
                  <div className='flex items-center'>
                    <Puzzle className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('widgets')}
                    </span>
                  </div>
                </Link>
              </li>

              <li className='menu nav-item'>
                <Link href='/font-icons' className='group'>
                  <div className='flex items-center'>
                    <Type className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('font_icons')}
                    </span>
                  </div>
                </Link>
              </li>

              <li className='menu nav-item'>
                <Link href='/dragndrop' className='group'>
                  <div className='flex items-center'>
                    <Move className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('drag_and_drop')}
                    </span>
                  </div>
                </Link>
              </li>

              <h2 className='bg-white-light/30 dark:bg-dark -mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase dark:bg-opacity-[0.08]'>
                <Minus className='hidden h-5 w-4 flex-none' />
                <span>{t('tables_and_forms')}</span>
              </h2>

              <li className='menu nav-item'>
                <Link href='/tables' className='group'>
                  <div className='flex items-center'>
                    <Table className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('tables')}
                    </span>
                  </div>
                </Link>
              </li>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'datalabel' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('datalabel')}
                >
                  <div className='flex items-center'>
                    <Database className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('datatables')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'datalabel'
                        ? '-rotate-90 rtl:rotate-90'
                        : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'datalabel' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/datatables/basic'>{t('basic')}</Link>
                    </li>
                    <li>
                      <Link href='/datatables/advanced'>{t('advanced')}</Link>
                    </li>
                    <li>
                      <Link href='/datatables/skin'>{t('skin')}</Link>
                    </li>
                    <li>
                      <Link href='/datatables/order-sorting'>
                        {t('order_sorting')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/datatables/multi-column'>
                        {t('multi_column')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/datatables/multiple-tables'>
                        {t('multiple_tables')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/datatables/alt-pagination'>
                        {t('alt_pagination')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/datatables/checkbox'>{t('checkbox')}</Link>
                    </li>
                    <li>
                      <Link href='/datatables/range-search'>
                        {t('range_search')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/datatables/export'>{t('export')}</Link>
                    </li>
                    <li>
                      <Link href='/datatables/column-chooser'>
                        {t('column_chooser')}
                      </Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'forms' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('forms')}
                >
                  <div className='flex items-center'>
                    <FormInput className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('forms')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'forms' ? '-rotate-90 rtl:rotate-90' : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'forms' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/forms/basic'>{t('basic')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/input-group'>{t('input_group')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/layouts'>{t('layouts')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/validation'>{t('validation')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/input-mask'>{t('input_mask')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/select2'>{t('select2')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/touchspin'>{t('touchspin')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/checkbox-radio'>
                        {t('checkbox_and_radio')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/forms/switches'>{t('switches')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/wizards'>{t('wizards')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/file-upload'>{t('file_upload')}</Link>
                    </li>
                    <li>
                      <Link href='/forms/quill-editor'>
                        {t('quill_editor')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/forms/markdown-editor'>
                        {t('markdown_editor')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/forms/date-picker'>
                        {t('date_and_range_picker')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/forms/clipboard'>{t('clipboard')}</Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <h2 className='bg-white-light/30 dark:bg-dark -mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase dark:bg-opacity-[0.08]'>
                <Minus className='hidden h-5 w-4 flex-none' />
                <span>{t('user_and_pages')}</span>
              </h2>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'users' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('users')}
                >
                  <div className='flex items-center'>
                    <Users className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('users')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'users' ? '-rotate-90 rtl:rotate-90' : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'users' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/users/profile'>{t('profile')}</Link>
                    </li>
                    <li>
                      <Link href='/users/user-account-settings'>
                        {t('account_settings')}
                      </Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'page' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('page')}
                >
                  <div className='flex items-center'>
                    <BookOpen className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('pages')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'page' ? '-rotate-90 rtl:rotate-90' : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'page' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/pages/knowledge-base'>
                        {t('knowledge_base')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/pages/contact-us-boxed' target='_blank'>
                        {t('contact_us_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/pages/contact-us-cover' target='_blank'>
                        {t('contact_us_cover')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/pages/faq'>{t('faq')}</Link>
                    </li>
                    <li>
                      <Link href='/pages/coming-soon-boxed' target='_blank'>
                        {t('coming_soon_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/pages/coming-soon-cover' target='_blank'>
                        {t('coming_soon_cover')}
                      </Link>
                    </li>
                    <li className='menu nav-item'>
                      <button
                        type='button'
                        className={`${
                          errorSubMenu ? 'open' : ''
                        } w-full before:h-[5px] before:w-[5px] before:rounded before:bg-gray-300 hover:bg-gray-100 ltr:before:mr-2 rtl:before:ml-2 dark:text-[#888ea8] dark:hover:bg-gray-900`}
                        onClick={() => setErrorSubMenu(!errorSubMenu)}
                      >
                        {t('error')}
                        <div
                          className={`${
                            errorSubMenu ? '-rotate-90 rtl:rotate-90' : ''
                          } ltr:ml-auto rtl:mr-auto`}
                        >
                          <ChevronsDown fill={true} className='h-4 w-4' />
                        </div>
                      </button>
                      <AnimateHeight
                        duration={300}
                        height={errorSubMenu ? 'auto' : 0}
                      >
                        <ul className='sub-menu text-gray-500'>
                          <li>
                            <a href='/pages/error404' target='_blank'>
                              {t('404')}
                            </a>
                          </li>
                          <li>
                            <a href='/pages/error500' target='_blank'>
                              {t('500')}
                            </a>
                          </li>
                          <li>
                            <a href='/pages/error503' target='_blank'>
                              {t('503')}
                            </a>
                          </li>
                        </ul>
                      </AnimateHeight>
                    </li>

                    <li>
                      <Link href='/pages/maintenence' target='_blank'>
                        {t('maintenence')}
                      </Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <li className='menu nav-item'>
                <button
                  type='button'
                  className={`${
                    currentMenu === 'auth' ? 'active' : ''
                  } nav-link group w-full`}
                  onClick={() => toggleMenu('auth')}
                >
                  <div className='flex items-center'>
                    <Shield className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('authentication')}
                    </span>
                  </div>

                  <div
                    className={
                      currentMenu !== 'auth' ? '-rotate-90 rtl:rotate-90' : ''
                    }
                  >
                    <ChevronDown />
                  </div>
                </button>

                <AnimateHeight
                  duration={300}
                  height={currentMenu === 'auth' ? 'auto' : 0}
                >
                  <ul className='sub-menu text-gray-500'>
                    <li>
                      <Link href='/auth/boxed-signin' target='_blank'>
                        {t('login_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/boxed-signup' target='_blank'>
                        {t('register_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/boxed-lockscreen' target='_blank'>
                        {t('unlock_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/boxed-password-reset' target='_blank'>
                        {t('recover_id_boxed')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/cover-login' target='_blank'>
                        {t('login_cover')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/cover-register' target='_blank'>
                        {t('register_cover')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/cover-lockscreen' target='_blank'>
                        {t('unlock_cover')}
                      </Link>
                    </li>
                    <li>
                      <Link href='/auth/cover-password-reset' target='_blank'>
                        {t('recover_id_cover')}
                      </Link>
                    </li>
                  </ul>
                </AnimateHeight>
              </li>

              <h2 className='bg-white-light/30 dark:bg-dark -mx-4 mb-1 flex items-center px-7 py-3 font-extrabold uppercase dark:bg-opacity-[0.08]'>
                <Minus className='hidden h-5 w-4 flex-none' />
                <span>{t('supports')}</span>
              </h2>

              <li className='menu nav-item'>
                <Link
                  href='https://vristo.sbthemes.com'
                  target='_blank'
                  className='nav-link group'
                >
                  <div className='flex items-center'>
                    <IconMenuDocumentation className='group-hover:!text-primary shrink-0' />
                    <span className='dark:group-hover:text-white-dark text-black ltr:pl-3 rtl:pr-3 dark:text-[#506690]'>
                      {t('documentation')}
                    </span>
                  </div>
                </Link>
              </li> */}
            </ul>
          </PerfectScrollbar>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
