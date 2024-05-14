import { useSession, signIn } from 'next-auth/react';
import { useState } from 'react';
import Logo from '../icons/logo';

interface Navbar {
  setToggleModal: (value: boolean) => void;
}

export default function Navbar({setToggleModal}: Navbar) {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex gap-5 justify-between px-7 py-3.5 w-full font-bold bg-black max-md:flex-wrap max-md:px-5 max-md:max-w-full">
      <div className="flex gap-5 text-3xl text-fuchsia-600 whitespace-nowrap">
        <Logo width={50} height={50} />
        <div className="flex-auto my-auto">Writum.AI</div>
      </div>
      <div className="flex gap-5 items-center my-auto text-xl text-center text-fuchsia-500 max-md:flex-wrap max-md:max-w-full">
        <button className="grow self-stretch my-auto">Jak to działa</button>
        <button onClick={() => setToggleModal(true)} className="self-stretch my-auto">Kontakt</button>
        <button className="justify-center self-stretch px-10 py-3 text-black bg-fuchsia-500 rounded-[30px] max-md:px-5" onClick={() => signIn('google', {callbackUrl: "/dashboard"})}>
          {session ? session.user?.name : "Zaloguj się"}
        </button>
      </div>
    </div>
  );
}
