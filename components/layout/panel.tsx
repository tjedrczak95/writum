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
import CompetitionCard from './competitionCard';
import { ModalType } from './settingsModal';
import ProjectSettings from './projectSettings';
import { ObjectId } from 'bson';
import { setProjects } from 'src/redux/slice/projectsSlice';

interface PanelProps {
  setActiveProject: (project: Project) => void;
  activeProject: Project | null;
  activeCompetition: Project | null;
  deleteProject?: (_id: string | ObjectId, type: string) => void;
  openHistory: (historyElement: History) => void;
}

const Panel = ({
  activeProject,
  activeCompetition,
  setActiveProject,
  deleteProject,
  openHistory
}: PanelProps) => {
  const [files, setFiles] = useState<File[]>();
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const { history } = useAppSelector((state: RootState) => state?.history);
  const currentHistory = history?.filter(
    (history) =>
      history?.projectId === activeProject?._id &&
      history?.competitionId === activeCompetition?._id
  );
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const [toggleModal, setToggleModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Historia czatu');
  const [modalType, setModalType] = useState<ModalType>('project');

  const openProjectSettings = () => {
    setModalTitle('');
    setModalType('project');
    setToggleModal(true);
  };

  const openChooseProject = () => {
    setModalType('chooseProject');
    setModalTitle('Wybierz projekt');
    setToggleModal(true);
  };

  const openAddProject = () => {
    setModalType('addProject');
    setToggleModal(false);
    setToggleModal(true);
  };

  const ref = useRef<HTMLInputElement>(null);
  const deleteFile = (file: File) => {
    let fileToDelete = files?.find((f: File) => f?.name === file?.name);
    setFiles(files?.filter((file: File) => file.name !== fileToDelete?.name));
  };
  const deleteHistoryElement = async (historyElement: History) => {
    let elementToDelete = history?.find(
      (he: History) => he?._id === historyElement?._id
    );
    dispatch(
      setHistory(
        history?.filter((he: History) => he?._id !== elementToDelete?._id)
      )
    );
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
    dispatch(setHistory([]));
  };
  const openFileDialog = () => {
    ref.current?.click();
  };

  const clearProjectDatabase = async () => {
    const deletePromise = fetch('/api/file', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        project: activeProject
      })
    });
    const response = await toast.promise(deletePromise, {
      pending: 'Usuywanie',
      success: 'Usunięto',
      error: 'Błąd'
    });
    if (response?.ok) {
      if (response?.ok) {
        const updatedProjects = JSON.parse(JSON.stringify(projects));
        let newProjects = updatedProjects?.map((project: Project) => project);
        let newProjectIndex = projects?.findIndex(
          (project) => project?._id === project?._id
        );
        newProjects[newProjectIndex].documentIds = [];
        dispatch(setProjects(newProjects));
        setActiveProject(newProjects[newProjectIndex]);
      }
    }
  };

  const openHistoryModal = () => {
    setModalTitle('Historia czatu');
    setModalType('history');
    setToggleModal(true);
  };

  const loadFiles = async () => {
    const formData = new FormData();
    const fileNames: string[] = [];
    const files = ref?.current?.files;
    formData.append('project', JSON.stringify(activeProject));
    formData.append('userId', JSON.stringify(activeProject?.userId));

    files &&
      Object.values(files).forEach((file) => {
        formData.append('file', file);
        fileNames?.push(file?.name);
      });

    /* Send request to our api route */
    const uploadPromise = fetch('/api/uploadAndIndexFiles', {
      method: 'POST',
      body: formData
    });
    const response = await toast.promise(uploadPromise, {
      pending: 'Wgrywanie plików',
      success: 'Pomyślnie wgrano pliki',
      error: 'Błąd'
    });

    if (response?.ok) {
      const updatedActiveProject = JSON.parse(JSON.stringify(activeProject));
      let newDocumentIds = updatedActiveProject?.documentIds?.map(
        (documentId: string) => documentId
      );
      newDocumentIds?.push(...fileNames);
      const updatedProjects = JSON.parse(JSON.stringify(projects));

      let newProjects = updatedProjects?.map((project: Project) => project);
      let newProjectIndex = projects?.findIndex(
        (project) => project?._id === activeProject?._id
      );
      newProjects[newProjectIndex].documentIds = newDocumentIds;
      dispatch(setProjects(newProjects));
      setActiveProject(newProjects[newProjectIndex]);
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
        <h2 className="text-base text-fuchsia-600">Projekt</h2>
        {projects && projects?.length > 0 && (
          <Button
            onClick={() => openChooseProject()}
            className="text-sm text-right text-fuchsia-500 underline hover:bg-none"
            color="none"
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
          <CompetitionCard
            project={activeProject}
            openCompetitionSettings={openProjectSettings}
            active={false}
          />
        )}
      </section>
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5">
        <h2 className="text-base text-fuchsia-600">Historia</h2>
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
          openHistory={openHistory}
        />
      ))}
      {currentHistory && currentHistory?.length > 0 && (
        <button
          onClick={() => openHistoryModal()}
          className="self-center mt-5 text-xs text-center text-fuchsia-500 underline"
        >
          Pokaż wszystko
        </button>
      )}
      <hr className="shrink-0 mt-5 h-px bg-black" />
      <section className="flex gap-5 justify-between mt-5 whitespace-nowrap">
        <h2 className="text-base text-fuchsia-600">Nauczanie</h2>
        <input
          type="file"
          ref={ref}
          accept=".PDF"
          className="hidden"
          multiple
          onChange={() => loadFiles()}
        />
      </section>
      <Button
        className="rounded-2xl text-white bg-fuchsia-800 hover:bg-fuchsia-900 h-11 mt-5 flex flex-row items-center justify-center font-bold"
        color="fuchsia"
        onClick={
          activeProject?.documentIds && activeProject?.documentIds?.length > 0
            ? clearProjectDatabase
            : openFileDialog
        }
      >
        {activeProject?.documentIds && activeProject?.documentIds?.length > 0
          ? 'Wyczyść bazę projektu'
          : 'Prześlij pliki'}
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
        size={
          modalType === 'project' || modalType === 'addProject' ? '5xl' : 'lg'
        }
        className="bg-zinc-800 bg-opacity-50"
      >
        <Modal.Header className="bg-transparent absolute w-full right-0 border-0" />
        <Modal.Body className="bg-black">
          <div className="flex flex-col items-center justify-center gap-5">
            <h3 className="text-white font-bold">{modalTitle}</h3>
            {modalType === 'addProject' && (
              <ProjectSettings
                type={modalType}
                setActiveProject={setActiveProject}
                setToggleModal={setToggleModal}
              />
            )}
            {modalType === 'project' && projects && (
              <ProjectSettings
                type={modalType}
                activeProject={activeProject}
                setActiveProject={setActiveProject}
              />
            )}
            {modalType === 'chooseProject' && projects && (
              <>
                <div className="flex flex-col mt-10 min-w-[50%] max-w-[50%] gap-5 justify-center items-center">
                  {projects?.map((project, index) => (
                    <CompetitionCard
                      key={index}
                      project={project}
                      active={activeProject?._id === project?._id}
                      className="items-center justify-between h-14"
                      setActiveProject={setActiveProject}
                      deleteProject={deleteProject}
                    />
                  ))}
                  <Button
                    onClick={() => openAddProject()}
                    className="bg-fuchsia-800 w-full h-14 hover:bg-fuchsia-900 text-white font-bold items-center justify-center"
                    color="none"
                  >
                    <p>Dodaj nowy</p>
                  </Button>
                </div>
              </>
            )}
            {modalType === 'history' &&
              history?.map((historyElement, index) => (
                <HistoryCard
                  key={index}
                  historyElement={historyElement}
                  deleteHistoryElement={deleteHistoryElement}
                  openHistory={openHistory}
                  closeModal={setToggleModal}
                />
              ))}
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Panel;
