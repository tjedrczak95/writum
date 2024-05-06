import { GetStaticProps } from 'next';
import { UserProps } from '@/lib/api/user';
import { defaultMetaProps } from '@/components/layout/meta';
import Image from 'next/image';
import MainImage from './../public/assets/image 270.png';
import Navbar from '@/components/layout/navbar';
import { useRouter } from 'next/router';
import { signIn, useSession } from 'next-auth/react';
import { Button, Modal } from 'flowbite-react';
import { ContactForm } from '@/components/layout/contactForm';
import { useState } from 'react';

export default function Home({ user }: { user: UserProps }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [toggleModal, setToggleModal] = useState(false);
  return (
    <div className="w-full max-md:max-w-full">
      <Navbar setToggleModal={setToggleModal} />
      <div className="flex gap-5 max-md:flex-col max-md:gap-0 justify-center">
        <div className="flex flex-col w-[42%] max-md:ml-0 max-md:w-full">
          <div className="flex flex-col self-stretch px-5 my-auto font-bold max-md:mt-10 max-md:max-w-full">
            <div className="text-6xl text-white max-md:max-w-full max-md:text-4xl">
              Witaj
            </div>
            <div className="mt-9 text-3xl text-fuchsia-500 max-md:max-w-full">
              Automatyzacja pracy biurowej jest na{' '}
              <span className="text-fuchsia-500">wyciągnięcie ręki.</span>
            </div>
            <div className="flex gap-5 mt-10 text-4xl text-center max-md:flex-wrap max-md:mt-5">
              <Button
                color="none"
                onClick={() =>
                  status === 'authenticated'
                    ? router?.push('/dashboard')
                    : signIn('google', { callbackUrl: '/dashboard' })
                }
                className="justify-center font-bold grow text-white whitespace-nowrap bg-fuchsia-800 hover:bg-fuchsia-900 rounded-full w-fit"
              >
                Zaczynamy
              </Button>
              <Button
                color="none"
                onClick={() => setToggleModal(true)}
                className="justify-center font-bold grow text-fuchsia-500 bg-black border border-fuchsia-500 border-solid rounded-full w-fit"
              >
                Uzyskaj dostęp
              </Button>
            </div>
          </div>
        </div>
        <div className="flex flex-col ml-5 w-[40%] max-md:ml-0 max-md:w-full">
          <Image
            alt=""
            src={MainImage?.src}
            className="grow w-full max-md:mt-4 max-md:max-w-full"
            width={760}
            height={861}
          />
        </div>
      </div>
      <Modal show={toggleModal} onClose={() => setToggleModal(false)}>
        <Modal.Header className="bg-black border-0 absolute right-0" />
        <Modal.Body className="bg-black">
          <ContactForm setToggleModal={setToggleModal} />
        </Modal.Body>
      </Modal>
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  return {
    props: {
      meta: defaultMetaProps
    },
    revalidate: 10
  };
};
