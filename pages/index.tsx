import { GetStaticProps } from 'next';
import {
  getAllUsers,
  UserProps,
  getUserCount,
  getFirstUser
} from '@/lib/api/user';
import { defaultMetaProps } from '@/components/layout/meta';
import clientPromise from '@/lib/mongodb';
import Image from 'next/image';
import MainImage from './../public/assets/image 270.png';
import Navbar from '@/components/layout/navbar';
import { useRouter } from 'next/router';
import { signIn, useSession } from 'next-auth/react';

export default function Home({ user }: { user: UserProps }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  return (
    <div className="self-center w-full max-w-[1323px] max-md:max-w-full">
      <Navbar />
      <div className="flex gap-5 max-md:flex-col max-md:gap-0 justify-center">
        <div className="flex flex-col w-[42%] max-md:ml-0 max-md:w-full">
          <div className="flex flex-col self-stretch px-5 my-auto font-bold max-md:mt-10 max-md:max-w-full">
            <div className="text-7xl text-white max-md:max-w-full max-md:text-4xl">
              Witajcie.
            </div>
            <div className="mt-9 text-4xl text-fuchsia-500 max-md:max-w-full">
              Automatyzacja pracy biurowej jest na{' '}
              <span className="text-fuchsia-500">wyciągnięcie ręki.</span>
            </div>
            <div className="flex gap-5 mt-28 text-2xl text-center max-md:flex-wrap max-md:mt-10">
              <button
                onClick={() =>
                  status === 'authenticated'
                    ? router?.push('/dashboard')
                    : signIn('google', { callbackUrl: '/dashboard' })
                }
                className="grow justify-center px-12 py-4 text-white whitespace-nowrap bg-fuchsia-900 rounded-[30px] w-fit max-md:px-5"
              >
                Zaczynamy
              </button>
              <div className="grow justify-center px-7 py-4 text-fuchsia-500 bg-black border border-fuchsia-500 border-solid rounded-[30px] w-fit max-md:px-5">
                Uzyskaj dostęp
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col ml-5 w-[40%] max-md:ml-0 max-md:w-full">
          <Image
            alt=""
            src={MainImage?.src}
            className="grow w-full aspect-[0.85] max-md:mt-4 max-md:max-w-full"
            width={760}
            height={861}
          />
        </div>
      </div>
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  // You should remove this try-catch block once your MongoDB Cluster is fully provisioned
  try {
    await clientPromise;
  } catch (e: any) {
    if (e.code === 'ENOTFOUND') {
      // cluster is still provisioning
      return {
        props: {
          clusterStillProvisioning: true
        }
      };
    } else {
      throw new Error(`Connection limit reached. Please try again later.`);
    }
  }

  const results = await getAllUsers();
  const totalUsers = await getUserCount();
  const firstUser = await getFirstUser();

  return {
    props: {
      meta: defaultMetaProps,
      results,
      totalUsers,
      user: firstUser
    },
    revalidate: 10
  };
};
