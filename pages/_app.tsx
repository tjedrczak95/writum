import '@/styles/globals.css';
import { AppProps } from 'next/app';
import { SessionProvider } from 'next-auth/react';
import Layout from '@/components/layout';
import StoreProvider from '@/components/StoreProvider';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export interface GPT_Settings {
  model: string;
  embedModel?: string;
  temperature?: number;
  topP?: number;
  maxRetries?: number;
  dimensions?: number;
  chunkOverlap?: number;
  chunkSize: number;
}

export const DEFAULT_GPT_SETTINGS: GPT_Settings = {
  model: 'gpt-3.5-turbo-16k',
  temperature: 0.5,
  topP: 0.5,
  maxRetries: 10,
  dimensions: 256,
  chunkOverlap: 400,
  chunkSize: 800,
  embedModel: 'text-embedding-3-large'

};

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <StoreProvider>
        <SessionProvider session={pageProps?.session}>
          <Layout {...pageProps}>
            <Component {...pageProps} />
          </Layout>
        </SessionProvider>
      </StoreProvider>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </>
  );
}
