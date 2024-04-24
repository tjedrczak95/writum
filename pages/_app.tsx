import '@/styles/globals.css';
import { AppProps } from 'next/app';
import { SessionProvider } from 'next-auth/react';
import Layout from '@/components/layout';
import { Provider } from 'react-redux';
import { store } from 'src/redux/store';
import StoreProvider from '@/components/StoreProvider';

export default function MyApp({
  Component,
  pageProps: { session, ...pageProps }
}: AppProps) {
  return (
    <StoreProvider>
      <SessionProvider session={session}>
        <Layout {...pageProps}>
          <Component {...pageProps} />
        </Layout>
      </SessionProvider>
    </StoreProvider>
  );
}
