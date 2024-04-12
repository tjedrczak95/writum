import FileCard from '@/components/layout/fileCard';
import HistoryCard, { HistoryElement } from '@/components/layout/historyCard';
import { signOut } from 'next-auth/react';
import Logo from '../icons/logo';
import { useRouter } from 'next/router';
import { useRef, useState } from 'react';
import Modal from './modal';
import { Document } from 'llamaindex';

interface PanelProps
{
  setDocuments: (doc: Document[]) => void;
}

const Panel = ({setDocuments}: PanelProps) => {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>();
  const [toggleModal, setToggleModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Historia czatu');
  const [modalMode, setModalMode] = useState<'history' | 'files' | 'general'>();
  const [history, setHistory] = useState<HistoryElement[]>([
    {
      title: 'Element historii',
      message: 'Message',
      data: new Date().getMilliseconds().toString()
    }
  ]);
  const ref = useRef<HTMLInputElement>(null);
  const deleteFile = (file: File) => {
    let fileToDelete = files?.find((f: File) => f?.name === file?.name);
    setFiles(files?.filter((file: File) => file.name !== fileToDelete?.name));
  };
  const deleteHistoryElement = (historyElement: HistoryElement) => {
    let elementToDelete = history?.find(
      (he: HistoryElement) => he?.title === historyElement?.title
    );
    setHistory(
      history?.filter(
        (he: HistoryElement) => he?.title !== elementToDelete?.title
      )
    );
  };
  const deleteAllHistory = () => {
    setHistory([]);
  };
  const openFileDialog = () => {
    ref.current?.click();
  };

  const openHistory = () => {
    setModalTitle('Historia czatu');
    setModalMode('history');
    setToggleModal(true);
  };

  const readMongo = async () => {
    const result = await fetch('/api/readMongo', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const { data } = await result?.json();
    if (data) {
      setDocuments(data);
    }
  };

  const loadFiles = async () => {
    console?.log(ref?.current?.files);
    if (ref?.current?.files) {
      let readedFiles: File[] = Array.from(ref?.current?.files)?.map(
        (file: File) => file
      );
      const result = await fetch('/api/readDirectory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dir: readedFiles[0].name
        })
      });
      setFiles(readedFiles);
    }
  };

  return (
    <div className="flex flex-col px-6 py-5 font-bold rounded-3xl bg-zinc-800 md:max-w-[282px] max-w-full overflow-y-auto">
      <header className="flex gap-5 justify-between">
        <Logo width={300} />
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
      </section>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5">
        <h2 className="text-base text-fuchsia-900">Historia</h2>
        <button
          className="text-sm text-right text-fuchsia-500 underline"
          onClick={() => deleteAllHistory()}
        >
          Usuń wszystko
        </button>
      </section>
      {history?.slice(0, 2)?.map((historyElement, index) => (
        <HistoryCard
          key={index}
          historyElement={historyElement}
          deleteHistoryElement={deleteHistoryElement}
        />
      ))}
      <button
        onClick={() => openHistory()}
        className="self-center mt-5 text-xs text-center text-fuchsia-500 underline"
      >
        Pokaż wszystko
      </button>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5 whitespace-nowrap">
        <h2 className="text-base text-fuchsia-900">Nauczanie</h2>
        <button
          className="text-sm text-right text-fuchsia-500 underline"
          onClick={openFileDialog}
        >
          Dodaj
        </button>
        <input
          type="file"
          ref={ref}
          className="hidden"
          multiple
          onChange={() => loadFiles()}
        />
      </section>
      {files?.map((file, index) => (
        <FileCard key={index} file={file} deleteFile={deleteFile} />
      ))}
      <div className="self-center mt-4 text-xs text-center text-fuchsia-500 underline">
        Pokaż wszystko
      </div>
      <button className="flex gap-3 self-center px-16 py-1.5 mt-11 text-xs text-center text-fuchsia-500 whitespace-nowrap rounded-xl border border-fuchsia-500 border-solid bg-zinc-800">
        <span onClick={() => signOut({ callbackUrl: '/' })} className="my-auto">
          Wyloguj
        </span>
      </button>
      <Modal
        toggleModal={toggleModal}
        setToggleModal={setToggleModal}
        title={modalTitle}
      >
        {modalMode === 'history' &&
          history.map((historyElement, index) => (
            <HistoryCard
              key={index}
              historyElement={historyElement}
              deleteHistoryElement={deleteHistoryElement}
            />
          ))}
      </Modal>
    </div>
  );
};

export default Panel;
