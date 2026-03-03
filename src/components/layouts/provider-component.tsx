'use client';
import { createTheme, MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import React, { ReactNode, Suspense, useEffect } from 'react';
import { Provider } from 'react-redux';

import '@mantine/core/styles.css';
import '@/styles/globals.css';
import 'flatpickr/dist/flatpickr.css';
import 'tippy.js/dist/tippy.css';

import { setRefreshTokenFn } from '@/lib/api/client';
import { refreshTenantToken } from '@/lib/auth-utils';
import { AuthProvider } from '@/hooks/auth/useAuth';

import { DefaultLoadingFallback } from '@/components/layouts/AuthGuard';
import { ThemeProvider } from '@/components/theme-provider';

import store from '@/store';

import App from '@/App';

interface IProps {
  children?: ReactNode;
}
const queryClient = new QueryClient();

// Mantine theme configuration
const mantineTheme = createTheme({
  /** Put your mantine theme customizations here */
  primaryColor: 'blue',
  fontFamily: 'var(--font-nunito), sans-serif',
});

import { MockDataProvider } from '@/lib/mock';

const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

const ProviderComponent = ({ children }: IProps) => {
  useEffect(() => {
    setRefreshTokenFn(refreshTenantToken);
  }, []);

  return (
    <MockDataProvider
      config={{
        enabled: USE_MOCK_DATA,
        delay: 500,
        storagePrefix: 'erp_mock_data_',
      }}
    >
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <ThemeProvider
            attribute='class'
            defaultTheme='light' // Paksa light mode agar sesuai desain Figma-mu di awal
            storageKey='theme'
          >
            <MantineProvider theme={mantineTheme} defaultColorScheme='light'>
              <AuthProvider>
                {/* <App> */}
                  {children} 
                {/* </App> */}
              </AuthProvider>
            </MantineProvider>
          </ThemeProvider>
        </Provider>
      </QueryClientProvider>
    </MockDataProvider>
  );
};

export default ProviderComponent;
