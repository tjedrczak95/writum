import { useState, ReactNode } from 'react';
import Sidebar from './sidebar';
import Navbar from './navbar';
import Directory from './directory';
import { ResultProps } from '@/lib/api/user';
import Toast from '@/components/layout/toast';
import Meta, { MetaProps } from '@/components/layout/meta';
import { useRouter } from 'next/router';
import { LoadingDots } from '@/components/icons';
import ClusterProvisioning from '@/components/layout/cluster-provisioning';
import Image from 'next/image';

export default function Layout({
  meta,
  results,
  totalUsers,
  username,
  clusterStillProvisioning,
  children
}: {
  meta: MetaProps;
  results: ResultProps[];
  totalUsers: number;
  username?: string;
  clusterStillProvisioning?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (router.isFallback) {
    return (
      <div className="h-screen w-screen flex justify-center items-center bg-black">
        <LoadingDots color="white" />
      </div>
    );
  }

  // You should remove this once your MongoDB Cluster is fully provisioned
  if (clusterStillProvisioning) {
    return <ClusterProvisioning />;
  }

  return (
    <div className="w-full mx-auto h-screen flex overflow-hidden bg-black">
      <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
        <Navbar />
        <div className="flex-1 relative z-0 flex overflow-hidden">
          <main className="flex-1 relative z-0 focus:outline-none xl:order-last flex justify-center">
            <div className="self-center mt-7 w-full max-w-[1323px] max-md:max-w-full">
              <div className="flex gap-5 max-md:flex-col max-md:gap-0">
                <div className="flex flex-col w-[42%] max-md:ml-0 max-md:w-full">
                  <div className="flex flex-col self-stretch px-5 my-auto font-bold max-md:mt-10 max-md:max-w-full">
                    <div className="text-7xl text-white max-md:max-w-full max-md:text-4xl">
                      Witajcie.
                    </div>
                    <div className="mt-9 text-4xl text-fuchsia-500 max-md:max-w-full">
                      Automatyzacja pracy biurowej jest na{' '}
                      <span className="text-fuchsia-500">
                        wyciągnięcie ręki.
                      </span>
                    </div>
                    <div className="flex gap-5 mt-28 text-2xl text-center max-md:flex-wrap max-md:mt-10">
                      <div className="grow justify-center px-12 py-4 text-white whitespace-nowrap bg-fuchsia-900 rounded-[30px] w-fit max-md:px-5">
                        Zaczynamy
                      </div>
                      <div className="grow justify-center px-7 py-4 text-fuchsia-500 bg-black border border-fuchsia-500 border-solid rounded-[30px] w-fit max-md:px-5">
                        Uzyskaj dostęp
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col ml-5 w-[58%] max-md:ml-0 max-md:w-full">
                  <Image
                    alt=""
                    src="https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=100 100w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=200 200w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=400 400w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=800 800w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=1200 1200w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=1600 1600w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&width=2000 2000w, https://cdn.builder.io/api/v1/image/assets/TEMP/9c3b096c44790442eb3a67d0b5fb8666ee86afb52aebf254086621ec6df0fd64?apiKey=964985196df6459492ace022ab7dffbe&"
                    className="grow w-full aspect-[0.85] max-md:mt-4 max-md:max-w-full"
                    width={760} 
                    height={861}
                  />
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
