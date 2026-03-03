'use client';
import { PropsWithChildren, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '@/lib/lang/i18n';

import {
  AuthGuard,
  DefaultLoadingFallback,
} from '@/components/layouts/AuthGuard';

import { IRootState } from '@/store';
import {
  toggleAnimation,
  toggleLayout,
  toggleMenu,
  toggleNavbar,
  toggleRTL,
  toggleSemidark,
  toggleTheme,
} from '@/store/themeConfigSlice';

function App({ children }: PropsWithChildren) {
  const themeConfig = useSelector((state: IRootState) => state.themeConfig);
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dispatch(toggleTheme(localStorage.getItem('theme') || themeConfig.theme));
    dispatch(toggleMenu(localStorage.getItem('menu') || themeConfig.menu));
    dispatch(
      toggleLayout(localStorage.getItem('layout') || themeConfig.layout),
    );
    dispatch(
      toggleRTL(localStorage.getItem('rtlClass') || themeConfig.rtlClass),
    );
    dispatch(
      toggleAnimation(
        localStorage.getItem('animation') || themeConfig.animation,
      ),
    );
    dispatch(
      toggleNavbar(localStorage.getItem('navbar') || themeConfig.navbar),
    );
    dispatch(
      toggleSemidark(localStorage.getItem('semidark') || themeConfig.semidark),
    );

    setIsLoading(false);
  }, [
    dispatch,
    themeConfig.theme,
    themeConfig.menu,
    themeConfig.layout,
    themeConfig.rtlClass,
    themeConfig.animation,
    themeConfig.navbar,
    themeConfig.semidark,
  ]);

  return (
    <AuthGuard>
      <div
        className={`${(themeConfig.sidebar && 'toggle-sidebar') || ''} ${
          themeConfig.menu
        } ${themeConfig.layout} ${
          themeConfig.rtlClass
        } main-section font-nunito relative text-sm font-normal antialiased`}
      >
        {isLoading ? <DefaultLoadingFallback /> : children}
      </div>
    </AuthGuard>
  );
}

export default App;
