import FileCard from '@/components/layout/fileCard';
import HistoryCard from '@/components/layout/historyCard';
import { signOut, useSession } from 'next-auth/react';
import Logo from '../icons/logo';
import { useRef, useState } from 'react';
import { Project } from '@/lib/api/project';
import { toast } from 'react-toastify';
import { Button, Modal } from 'flowbite-react';
import { RootState } from '@/lib/store';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { History, setHistory } from 'src/redux/slice/historySlice';

interface PanelProps {
  openChooseProject: () => void;
  openAddProject: () => void;
  activeProject: Project | null;
}

const Panel = ({
  openChooseProject,
  activeProject,
  openAddProject
}: PanelProps) => {
  const [files, setFiles] = useState<File[]>();
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const { history } = useAppSelector((state: RootState) => state?.history);
  const currentHistory = history?.filter((history) => history?.projectId === activeProject?._id);
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const [toggleModal, setToggleModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Historia czatu');
  const [modalMode, setModalMode] = useState<'history' | 'files' | 'general'>();
  const ref = useRef<HTMLInputElement>(null);
  const deleteFile = (file: File) => {
    let fileToDelete = files?.find((f: File) => f?.name === file?.name);
    setFiles(files?.filter((file: File) => file.name !== fileToDelete?.name));
  };
  const deleteHistoryElement = async (historyElement: History) => {
    let elementToDelete = history?.find(
      (he: History) => he?._id === historyElement?._id
    );
    dispatch(setHistory(
      history?.filter((he: History) => he?._id !== elementToDelete?._id)
    ));
    const result = await fetch('/api/history', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        _id: historyElement?._id
      })
    });
  };
  const deleteAllHistory = async () => {
    const result = await fetch('/api/history', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: activeProject?.userId
      })
    });
    const { message } = await result?.json();
    result?.ok ? toast?.success(message) : toast.error(message);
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

  const loadFiles = async () => {
    const formData = new FormData();
    const files = ref?.current?.files;
    files &&
      Object.values(files).forEach((file) => {
        formData.append('file', file);
      });

    /* Send request to our api route */
    const response = await fetch('/api/uploadFiles', {
      method: 'POST',
      body: formData
    });

    const body = (await response.json()) as {
      status: 'ok' | 'fail';
      message: string;
    };
    if (body?.status === 'fail') {
      toast.error(body?.message);
      return;
    } else {
      toast.success(body?.message);
      const response = await fetch('/api/readTempDirectory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project: { ...activeProject },
          userId: activeProject?.userId
        })
      });
      const updateResponse = (await response.json()) as {
        status: 'ok' | 'fail';
        message: string;
      };
      if (updateResponse?.status === 'fail') {
        toast.error(updateResponse?.message);
        return;
      } else {
        toast.success(updateResponse?.message);
      }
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
      <section className="flex gap-5 justify-between mt-3.5 items-center">
        <h2 className="text-base text-fuchsia-900">Projekty</h2>
        {projects && projects?.length > 0 && (
          <Button
            onClick={() => openChooseProject()}
            className="text-sm text-right text-fuchsia-500 underline hover:bg-none"
            color='none'
          >
            Zmień projekt
          </Button>
        )}
      </section>
      <section className="flex gap-5 justify-between mt-4 w-full text-white whitespace-nowrap">
        {!projects ||
          (projects?.length === 0 && (
            <Button
              onClick={() => openAddProject()}
              className="rounded-2xl grow text-white bg-fuchsia-800 hover:bg-fuchsia-900 flex flex-row items-center justify-center font-bold"
              color="none"
            >
              Dodaj
            </Button>
          ))}
        {activeProject && (
          <div className="flex gap-5 text-sm">
            <img
              src={activeProject?.image}
              alt=""
              className="shrink-0 rounded-full border border-fuchsia-500 border-solid aspect-square w-[34px]"
            />
            <div className="my-auto">{activeProject?.name}</div>
          </div>
        )}
      </section>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5">
        <h2 className="text-base text-fuchsia-900">Historia</h2>
        {currentHistory && currentHistory?.length > 0 && (
          <button
            className="text-sm text-right text-fuchsia-500 underline"
            onClick={() => deleteAllHistory()}
          >
            Usuń wszystko
          </button>
        )}
      </section>
      {currentHistory?.slice(0, 2)?.map((historyElement, index) => (
        <HistoryCard
          key={index}
          historyElement={historyElement}
          deleteHistoryElement={deleteHistoryElement}
        />
      ))}
      {currentHistory && currentHistory?.length > 0 && (
        <button
          onClick={() => openHistory()}
          className="self-center mt-5 text-xs text-center text-fuchsia-500 underline"
        >
          Pokaż wszystko
        </button>
      )}
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5 whitespace-nowrap">
        <h2 className="text-base text-fuchsia-900">Nauczanie</h2>
        <input
          type="file"
          ref={ref}
          accept=".PDF"
          className="hidden"
          multiple
          onChange={() => loadFiles()}
        />
      </section>
      {files?.map((file, index) => (
        <FileCard key={index} file={file} deleteFile={deleteFile} />
      ))}
      <Button
        className="rounded-2xl text-white bg-fuchsia-800 hover:bg-fuchsia-900 h-11 mt-5 flex flex-row items-center justify-center font-bold"
        color="fuchsia"
        onClick={openFileDialog}
      >
        {activeProject?.documentIds ? 'Naucz od nowa' : 'Prześlij pliki'}
      </Button>
      <button className="flex gap-3 self-center px-16 py-1.5 mt-11 text-xs text-center text-fuchsia-500 whitespace-nowrap rounded-xl border border-fuchsia-500 border-solid bg-zinc-800">
        <span onClick={() => signOut({ callbackUrl: '/' })} className="my-auto">
          Wyloguj
        </span>
      </button>
      <Modal
        show={toggleModal}
        onClose={() => setToggleModal(false)}
        title={modalTitle}
        size="md"
        className="bg-zinc-800 bg-opacity-50"
      >
        <Modal.Header className="bg-transparent absolute w-full right-0 border-0" />
        <Modal.Body className="bg-black">
          <div className="flex flex-col items-center justify-center gap-5">
            <h3 className="text-white font-bold">{modalTitle}</h3>
            {modalMode === 'history' &&
              history?.map((historyElement, index) => (
                <HistoryCard
                  key={index}
                  historyElement={historyElement}
                  deleteHistoryElement={deleteHistoryElement}
                />
              ))}
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Panel;
