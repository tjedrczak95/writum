import Chat from '@/components/layout/chat';
import CompetitionCard from '@/components/layout/competitionCard';
import { MessageProps } from '@/components/layout/message';
import Panel from '@/components/layout/panel';
import ProjectSettings from '@/components/layout/projectSettings';
import RoundButton from '@/components/layout/roundButton';
import { getUserHistory } from '@/lib/api/history';
import { Project, getUserProjects } from '@/lib/api/project';
import { getUser } from '@/lib/api/user';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { RootState } from '@/lib/store';
import {
  CogIcon,
  CurrencyDollarIcon,
  PaperAirplaneIcon,
  UserIcon
} from '@heroicons/react/solid';
import { ObjectId } from 'bson';
import { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { getServerSession } from 'next-auth';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { setCompetitions } from 'src/redux/slice/competitionsSlice';
import { setProjects } from 'src/redux/slice/projectsSlice';
import { authOptions } from 'pages/api/auth/[...nextauth]';
import SettingsModal, { ModalType } from '@/components/layout/settingsModal';
import { Button, Modal } from 'flowbite-react';
import { History, Message, setHistory } from 'src/redux/slice/historySlice';
import { setUser } from 'src/redux/slice/userSlice';
import { OpenAI, Settings } from 'llamaindex';
import { DEFAULT_GPT_SETTINGS } from './_app';
import { redirect } from 'next/navigation';

interface ChatHistoryResponse {
  messages: Message[];
  messagesBefore: number;
}

interface ProjectDeletedFlag {
  type: string;
  deleted: boolean;
}

const Dashboard = ({
  fetchedHistory,
  fetchedProjects,
  fetchedCompetitions,
  fetchedUser
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const { competitions } = useSelector(
    (state: RootState) => state.competitions
  );
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const { history } = useAppSelector((state: RootState) => state?.history);
  const { user } = useAppSelector((state: RootState) => state?.user);
  const [activeCompetition, setActiveCompetition] = useState<Project | null>(
    fetchedCompetitions && fetchedCompetitions[0]
  );
  const [activeProject, setActiveProject] = useState<Project | null>(
    fetchedProjects && fetchedProjects[0]
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const [messages, setMessages] = useState<MessageProps[]>([]);
  const [currentChatHistory, setCurrentChatHistory] =
    useState<ChatHistoryResponse | null>(null);
  const [message, setMessage] = useState<MessageProps>();
  const [loadingResponse, setLoadingResponse] = useState<boolean>(false);
  const [sended, setSended] = useState<boolean>(false);
  const [toggleModal, setToggleModal] = useState(false);
  const [toggleChooseModal, setToggleChooseModal] = useState(false);
  const [toggleSettingsModal, setToggleSettingsModal] = useState(false);
  const [modalTitle, setModalTitle] = useState<string>();
  const [modalType, setModalType] = useState<ModalType>('project');
  const [projectDeleted, setProjectDeleted] = useState<ProjectDeletedFlag>({
    deleted: false,
    type: 'project'
  });
  const [value, setValue] = useState('');
  // const { projects } = useSelector((state: RootState) => state.projects);

  const openChooseCompetition = () => {
    setModalTitle('Wybierz konkurs');
    setModalType('chooseCompetition');
    setToggleChooseModal(true);
  };

  const openAddCompetition = () => {
    setModalTitle('Dodaj konkurs');
    setModalType('addCompetition');
    setToggleChooseModal(false);
    setToggleModal(true);
  };

  const openHistory = (historyElement: History) => {
    setCurrentChatHistory(historyElement);
    let newMessages: MessageProps[] = [];
    historyElement?.messages?.forEach((message) => newMessages.push({message: message?.content, type: message?.role === 'user' ? 'question' : 'response'}))
    setMessages(newMessages);
  };

  const openCompetitionSettings = () => {
    setModalTitle('');
    setModalType('competition');
    setToggleModal(true);
  };

  const changeActiveProject = async (project: Project) => {
    project?.type === 'project'
      ? setActiveProject(project)
      : setActiveCompetition(project);
    currentChatHistory && (await newChat());
    setToggleChooseModal(!toggleChooseModal);
  };

  const deleteProject = async (_id: string | ObjectId, type: string) => {
    const result = await fetch('/api/project', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        project:
          type === 'project'
            ? projects?.find((project) => project?._id === _id)
            : competitions?.find((competition) => competition?._id === _id),
        _id,
        userId: user?.id
      })
    });
    if (result?.ok) {
      dispatch(
        type === 'project'
          ? setProjects(
              projects?.filter((project: Project) => project?._id !== _id)
            )
          : setCompetitions(
              competitions?.filter(
                (competition: Project) => competition?._id !== _id
              )
            )
      );
      setProjectDeleted({ deleted: true, type: type });
      toast.success('Pomyślnie usunięto');
    } else {
      toast.error('Wystąpił błąd');
    }
  };

  const sendMessage = async () => {
    if (!activeProject || !activeCompetition) {
      toast.error('Brak aktywnego projektu bądź konkursu!');
      return;
    }
    const query = inputRef?.current?.value;
    let newMessage: MessageProps = {
      message: query ?? '',
      type: 'question'
    };
    setMessage(newMessage);
    setSended(true);
    setValue('');
    setLoadingResponse(true);
    const result = await fetch('/api/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: query,
        chatHistory: currentChatHistory,
        userId: user?.id,
        projectId: activeProject?._id,
        competitionId: activeCompetition?._id,
        gptSettings: user?.settings?.gptSettings
      })
    });
    const response = await result?.json();
    if (response?.payload) {
      newMessage = {
        message: response?.payload?.result?.response ?? '',
        type: 'response'
      };
      setLoadingResponse(false);
      setMessage(newMessage);
      setSended(true);
      setCurrentChatHistory(response?.payload?.chatHistory);
    } else {
      toast?.error('Wystąpił błąd');
      console?.error(response);
      setLoadingResponse(false);
    }
  };

  const newChat = async () => {
    setMessage(undefined);
    setSended(true);
    let newHistoryEntry: History;
    let newHistory = [...history];
    if (currentChatHistory && activeProject && activeCompetition) {
      newHistoryEntry = {
        ...currentChatHistory,
        date: new Date().toISOString(),
        userId: user?.id?.toString() ?? '',
        projectId: activeProject?._id?.toString(),
        competitionId: activeCompetition?._id?.toString()
      };
      newHistory?.push(newHistoryEntry);
      dispatch(setHistory(newHistory));

      const result = await fetch('/api/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chatHistory: currentChatHistory,
          userId: user?.id,
          projectId: activeProject?._id,
          competitionId: activeCompetition?._id
        })
      });
      setCurrentChatHistory(null);
    }
  };

  useEffect(() => {
    if (sended) {
      let msg = messages;
      if (!message) {
        setMessages([]);
      } else {
        message && msg?.push(message);
        message && setMessages(msg);
      }
      setSended(false);
    }
  }, [message, messages, activeProject, activeCompetition]);

  useEffect(() => {
    if (projectDeleted?.deleted) {
      projectDeleted?.type === 'project'
        ? projects?.length > 0
          ? setActiveProject(projects[0])
          : setActiveProject(null)
        : competitions?.length > 0
        ? setActiveCompetition(competitions[0])
        : setActiveCompetition(null);
    }
  }, [projects, competitions, projectDeleted]);

  useEffect(() => {
    fetchedProjects !== projects &&
      fetchedProjects &&
      dispatch(setProjects(fetchedProjects));
    fetchedCompetitions !== competitions &&
      fetchedCompetitions &&
      dispatch(setCompetitions(fetchedCompetitions));
    fetchedHistory !== history &&
      fetchedHistory &&
      dispatch(setHistory(fetchedHistory));
    fetchedUser !== user && fetchedUser && dispatch(setUser(fetchedUser));
  }, []);

  const exampleData = [
    {
      imageSrc:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/21a7f2d6219b8fdcfae6b6f667899c0f251bd2669f28830f5009fa41f0038f1f?apiKey=964985196df6459492ace022ab7dffbe&',
      text: 'Pozytywny wpływ projektu na realizację polityki równości szans i niedyskryminacji, w tym dostępności dla osób z niepełnosprawnościami.'
    },
    {
      imageSrc:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/21a7f2d6219b8fdcfae6b6f667899c0f251bd2669f28830f5009fa41f0038f1f?apiKey=964985196df6459492ace022ab7dffbe&',
      text: 'Pozytywny wpływ projektu na realizację polityki równości szans i niedyskryminacji, w tym dostępności dla osób z niepełnosprawnościami.'
    },
    {
      imageSrc:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/21a7f2d6219b8fdcfae6b6f667899c0f251bd2669f28830f5009fa41f0038f1f?apiKey=964985196df6459492ace022ab7dffbe&',
      text: 'Pozytywny wpływ projektu na realizację polityki równości szans i niedyskryminacji, w tym dostępności dla osób z niepełnosprawnościami.'
    }
  ];
  return (
    <div className="gap-5 flex md:flex-row flex-col w-full p-5 h-screen">
      <Panel
        activeProject={activeProject}
        setActiveProject={setActiveProject}
        deleteProject={deleteProject}
        activeCompetition={activeCompetition}
        openHistory={openHistory}
      />
      <div className="flex gap-5 max-md:flex-wrap w-full items-start justify-between flex-col">
        <div className="w-full">
          <div className="flex flex-row w-full">
            <div className="grow flex items-center justify-between p-8 text-xl font-bold text-white whitespace-nowrap rounded-3xl bg-zinc-800 h-20 max-md:px-5 max-md:max-w-full">
              <div className="flex flex-row items-center w-1/3">
                <p className="mr-5">Konkurs: </p>
                {activeCompetition && (
                  <CompetitionCard
                    project={activeCompetition}
                    openCompetitionSettings={openCompetitionSettings}
                    active={false}
                  />
                )}
              </div>
              <div className="flex flex-row">
                <Button
                  onClick={() => openChooseCompetition()}
                  className="mr-3 bg-fuchsia-800 hover:bg-fuchsia-900 font-bold"
                  color="none"
                  disabled={!competitions || competitions?.length === 0}
                >
                  Zmień
                </Button>
                <Button
                  onClick={() => openAddCompetition()}
                  className="bg-fuchsia-800 hover:bg-fuchsia-900 font-bold"
                  color="none"
                >
                  Dodaj nowy
                </Button>
              </div>
            </div>

            <div className="flex gap-2 px-5 h-20 py-4">
              <RoundButton onClick={() => setToggleSettingsModal(true)}>
                <CogIcon width={20} height={20} color="#86198f" />
              </RoundButton>
              <RoundButton>
                <CurrencyDollarIcon
                  width={32}
                  height={25}
                  color="#86198f"
                  onClick={() =>
                    window.open(
                      'https://platform.openai.com/settings/organization/billing/overview',
                      '_blank'
                    )
                  }
                />
              </RoundButton>
              <RoundButton className="hidden">
                <UserIcon width={32} height={25} color="#86198f" />
              </RoundButton>
            </div>
          </div>
          {/* <h2 className="text-base text-neutral-600 my-5">Przykłady</h2>
          <div className="flex md:flex-row flex-col gap-5">
            {exampleData.map((example, index) => (
              <ExampleItem key={index} text={example.text} />
            ))}
          </div> */}
        </div>
        <Chat messages={messages} loadingResponse={loadingResponse} />
        <div className="flex flex-col items-end justify-end w-full gap-3">
          <Button
            onClick={newChat}
            color="none"
            className="bg-zinc-800 hover:bg-zinc-900 text-fuchsia-500 border border-fuchsia-500 border-solid"
          >
            + Nowy czat
          </Button>
          <div className="flex flex-row w-full relative">
            <div className="flex w-full gap-5 justify-between items-center px-6 py-2 text-sm font-bold rounded-xl bg-zinc-800 text-neutral-500 max-md:flex-wrap max-md:pl-5">
              <input
                type="text"
                id="chatInput"
                ref={inputRef}
                value={value}
                onKeyDownCapture={(e) => e?.key === 'Enter' && sendMessage()}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setValue(e.target?.value)
                }
                placeholder="Napisz tutaj"
                className="bg-transparent h-full focus:ring-transparent border-none font-normal focus:border-0 focus:outline-0 w-full text-neutral-500 placeholder:text-neutral-500"
              />
            </div>
            <button
              onClick={() => sendMessage()}
              className="absolute right-0 inset-y-0 mr-6 rotate-45"
            >
              <PaperAirplaneIcon width={20} color="#86198f" />
            </button>
          </div>
        </div>
      </div>
      <Modal
        show={toggleModal}
        onClose={() => setToggleModal(false)}
        size="5xl"
        className="bg-zinc-800 bg-opacity-90"
      >
        <Modal.Header className="bg-transparent absolute w-full right-0 border-0" />
        <Modal.Body className="bg-black">
          <div className="flex flex-col items-center justify-center gap-5">
            <h3></h3>
            {modalType === 'competition' && competitions && (
              <ProjectSettings
                type={modalType}
                activeProject={activeCompetition}
                setActiveProject={setActiveCompetition}
              />
            )}
            {modalType === 'addCompetition' && (
              <ProjectSettings
                type={modalType}
                setActiveProject={setActiveCompetition}
                setToggleModal={setToggleModal}
              />
            )}
          </div>
        </Modal.Body>
      </Modal>
      <Modal
        show={toggleChooseModal}
        onClose={() => setToggleChooseModal(false)}
        size="lg"
        className="bg-zinc-800 bg-opacity-90"
      >
        <Modal.Header className="bg-transparent absolute w-full right-0 border-0" />
        <Modal.Body className="bg-black rounded items-center justify-center flex">
          <div className="flex flex-col gap-5 min-w-[50%] max-w-[50%] justify-center items-center">
            <h3 className="text-white font-bold">{modalTitle}</h3>
            {modalType === 'chooseCompetition' && competitions && (
              <>
                {competitions?.map((competition, index) => (
                  <CompetitionCard
                    key={index}
                    project={competition}
                    active={activeCompetition?._id === competition?._id}
                    className="items-center justify-center h-14"
                    setActiveProject={changeActiveProject}
                    deleteProject={deleteProject}
                  />
                ))}
                <Button
                  onClick={() => openAddCompetition()}
                  className="bg-fuchsia-800 w-full h-14 hover:bg-fuchsia-900 text-white font-bold items-center justify-center"
                  color="none"
                >
                  <p>Dodaj nowy</p>
                </Button>
              </>
            )}
          </div>
        </Modal.Body>
      </Modal>
      <SettingsModal
        setToggleModal={setToggleSettingsModal}
        toggleModal={toggleSettingsModal}
      />
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (!session?.user) {
    return {
      redirect: {
        permanent: false,
        destination: '/'
      },
      props: {}
    };
  }
  const fetchedUser = await getUser(session?.user?.email ?? '');
  let llm = new OpenAI({
    ...(fetchedUser?.settings?.gptSettings ?? DEFAULT_GPT_SETTINGS)
  });
  Settings.llm = llm;
  const fetchedHistory = await getUserHistory(fetchedUser?.id ?? '');
  const allProjects = await getUserProjects(fetchedUser?.id ?? '');
  const fetchedProjects =
    allProjects?.filter((project: Project) => project?.type === 'project') ??
    null;
  const fetchedCompetitions =
    allProjects &&
    allProjects?.filter(
      (competition: Project) => competition?.type === 'competition'
    );

  return {
    props: {
      fetchedHistory,
      fetchedProjects,
      fetchedCompetitions,
      fetchedUser,
      session
    }
  };
};

export default Dashboard;
