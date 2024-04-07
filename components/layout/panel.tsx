import FileCard from '@/components/layout/fileCard';
import HistoryCard from '@/components/layout/historyCard';
import { signOut } from 'next-auth/react';
import * as React from 'react';
import Logo from '../icons/logo';
import { useRouter } from 'next/router';

const Panel = () => {
  const router = useRouter();
  const projects = [
    {
      name: 'Podaj nazwę projektu reali...',
      message:
        'Projekt realizuje misję zrównoważonego rozwoju dla firm działających na....'
    }
  ];

  const instructions = [
    {
      title: 'Instrukcja.pdf',
      type: 'PDF',
      addedBy: 'User1234',
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/351107be4e145c83084cd4fe0c1b8340012366f7d4524592679037b7056217cb?apiKey=964985196df6459492ace022ab7dffbe&'
    }
  ];

  return (
    <div className="flex flex-col px-6 py-5 font-bold rounded-3xl bg-zinc-800 md:max-w-[282px] max-w-full">
      <header
        className="flex gap-5 justify-between"
        onClick={() => router?.push('/')}
      >
        <Logo />
        <div className="flex flex-col my-auto">
          <h1 className="text-3xl text-fuchsia-600">Writum.AI</h1>
          <div className="self-end mt-2.5 text-base text-right text-white">
            Prototyp 1.0
          </div>
        </div>
      </header>
      <hr className="shrink-0 mt-7 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-3.5">
        <h2 className="text-base text-fuchsia-900">Wybrane</h2>
        <div className="text-sm text-right text-fuchsia-500 underline">
          Zmień projekt
        </div>
      </section>
      <section className="flex gap-5 justify-between mt-4 w-full text-white whitespace-nowrap">
        <div className="flex gap-5 text-sm">
          <img
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/52dd3a789fa049aa4bc99aa25b8e47680cec2e42b7d35be097fece04f50e0fb7?apiKey=964985196df6459492ace022ab7dffbe&"
            alt=""
            className="shrink-0 rounded-full border border-fuchsia-500 border-solid aspect-square w-[34px]"
          />
          <div className="my-auto">Staromiejska</div>
        </div>
        <div className="justify-center py-1 my-auto text-xs text-center bg-fuchsia-500 rounded-3xl">
          +2
        </div>
      </section>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5">
        <h2 className="text-base text-fuchsia-900">Historia</h2>
        <div className="text-sm text-right text-fuchsia-500 underline">
          Usuń wszystko
        </div>
      </section>
      {projects.map((project, index) => (
        <HistoryCard key={index} {...project} />
      ))}
      <div className="self-center mt-5 text-xs text-center text-fuchsia-500 underline">
        Pokaż wszystko
      </div>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5 whitespace-nowrap">
        <h2 className="text-base text-fuchsia-900">Nauczanie</h2>
        <div className="text-sm text-right text-fuchsia-500 underline">
          Dodaj
        </div>
      </section>
      {instructions.map((instruction, index) => (
        <FileCard key={index} {...instruction} />
      ))}
      <div className="self-center mt-4 text-xs text-center text-fuchsia-500 underline">
        Pokaż wszystko
      </div>
      <button className="flex gap-3 self-center px-16 py-1.5 mt-11 text-xs text-center text-fuchsia-500 whitespace-nowrap rounded-xl border border-fuchsia-500 border-solid bg-zinc-800">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/TEMP/7b07acb91681870d6cb861decc75c2b60e9c674b3749abe74da392640a7fcbcd?apiKey=964985196df6459492ace022ab7dffbe&"
          alt=""
          className="shrink-0 aspect-square w-[19px]"
        />
        <span onClick={() => signOut({ callbackUrl: '/' })} className="my-auto">
          Wyloguj
        </span>
      </button>
    </div>
  );
};

export default Panel;
