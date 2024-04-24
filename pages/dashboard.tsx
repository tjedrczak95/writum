import ExampleItem from '@/components/exampleItem';
import Button from '@/components/layout/button';
import Chat from '@/components/layout/chat';
import CompetitionCard from '@/components/layout/competitionCard';
import { MessageProps } from '@/components/layout/message';
import Modal, { ModalType } from '@/components/layout/modal';
import Panel from '@/components/layout/panel';
import ProjectSettings from '@/components/layout/projectSettings';
import RoundButton from '@/components/layout/roundButton';
import { HistoryProps, Message, getUserHistory } from '@/lib/api/history';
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
import { InferGetServerSidePropsType, NextPageContext } from 'next';
import { getSession } from 'next-auth/react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCompetitions } from 'src/redux/slice/competitionsSlice';
import { setProjects } from 'src/redux/slice/projectsSlice';

interface ChatHistoryResponse {
  messages: Message[];
  messagesBefore: number;
}

const Dashboard = ({
  history,
  fetchedProjects,
  fetchedCompetitions,
  fetchedActiveCompetition,
  fetchedActiveProject,
  user
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const { competitions } = useSelector(
    (state: RootState) => state.competitions
  );
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const [activeCompetition, setActiveCompetition] = useState<Project | null>(
    fetchedActiveCompetition
  );
  const [activeProject, setactiveProject] = useState<Project | null>(
    fetchedActiveProject ?? null
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const [messages, setMessages] = useState<MessageProps[]>([]);
  const [userHistory, setUserHistory] = useState<HistoryProps[] | null>(
    history
  );
  const [currentChatHistory, setCurrentChatHistory] =
    useState<ChatHistoryResponse | null>(null);
  const [message, setMessage] = useState<MessageProps>();
  const [sended, setSended] = useState<boolean>(false);
  const [activeProjectID, setActiveProjectID] = useState<string | ObjectId>(
    user?.settings?.activeProject ?? ''
  );
  const [activeCompetitionID, setActiveCompetitionID] = useState<
    string | ObjectId
  >(user?.settings?.activeCompetition ?? '');
  const [toggleModal, setToggleModal] = useState(false);
  const [modalTitle, setModalTitle] = useState<string>();
  const [modalType, setModalType] = useState<ModalType>('project');
  const [value, setValue] = useState('');
  // const { projects } = useSelector((state: RootState) => state.projects);

  const openProjectSettings = () => {
    setModalTitle('');
    setModalType('project');
    setToggleModal(true);
  };

  const openChooseProject = () => {
    setModalType('chooseProject');
    setModalTitle('Wybierz projekt');
    console?.log(projects);
    setToggleModal(true);
  };

  const openChooseCompetition = () => {
    setModalTitle('Wybierz konkurs');
    setModalType('chooseCompetition');
    setToggleModal(true);
  };

  const openAddCompetition = () => {
    setModalTitle('Dodaj konkurs');
    setModalType('addCompetition');
    setToggleModal(true);
  };

  const openAddProject = () => {
    setModalTitle('Dodaj projekt');
    setModalType('addProject');
    setToggleModal(true);
  };

  const openCompetitionSettings = () => {
    setModalTitle('');
    setModalType('competition');
    setToggleModal(true);
  };

  const changeActiveProject = async (_id: string | ObjectId) => {
    setActiveProjectID(_id);
    let newActiveProject = projects?.find(
      (project: Project) => project?._id === _id
    );
    setactiveProject(newActiveProject ?? null);
    setToggleModal(!toggleModal);
  };

  const changeActiveCompetiton = async (_id: string | ObjectId) => {
    setActiveCompetitionID(_id);
    let newActiveCompetition = competitions?.find(
      (competition: Project) => competition?._id === _id
    );
    setActiveCompetition(newActiveCompetition ?? null);
    setToggleModal(!toggleModal);
  };
  const sendMessage = async () => {
    const query = inputRef?.current?.value;
    let newMessage: MessageProps = {
      message: query ?? '',
      type: 'question'
    };
    setMessage(newMessage);
    setSended(true);
    setValue('');
    const result = await fetch('/api/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query,
        currentChatHistory
      })
    });
    const response = await result?.json();
    if (response?.payload) {
      newMessage = {
        message: response?.payload?.result?.response ?? '',
        type: 'response'
      };
      setMessage(newMessage);
      setSended(true);
      setCurrentChatHistory(response?.payload?.chatHistory);
    }
  };

  const newChat = async () => {
    setMessage(undefined);
    setSended(true);
    let newHistoryEntry: HistoryProps;
    let newHistory = history;
    if (currentChatHistory) {
      newHistoryEntry = {
        ...currentChatHistory,
        date: new Date().toISOString(),
        userId: user?.id ?? ''
      };
      newHistory?.push(newHistoryEntry);
      setUserHistory(newHistory);
    }
    const result = await fetch('/api/history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chatHistory: currentChatHistory,
        userId: user?.id,
        data: new Date().getMilliseconds().toString()
      })
    });
    setCurrentChatHistory(null);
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
    fetchedProjects !== projects &&
      fetchedProjects &&
      dispatch(setProjects(fetchedProjects));
    fetchedCompetitions !== competitions &&
      fetchedCompetitions &&
      dispatch(setCompetitions(fetchedCompetitions));
  }, [competitions, dispatch, projects, fetchedProjects, fetchedCompetitions]);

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
      <Panel history={userHistory} openChooseProject={openChooseProject} />
      <div className="flex gap-5 max-md:flex-wrap w-full items-start justify-between flex-col">
        <div>
          <div className="flex flex-row w-full">
            <div className="grow flex items-center justify-between p-8 text-xl font-bold text-white whitespace-nowrap rounded-3xl bg-zinc-800 h-20 max-md:px-5 max-md:max-w-full">
              <div className="flex flex-row items-center">
                <p className="mr-5">Konkurs: </p>
                {activeCompetition && (
                  <CompetitionCard
                    project={activeCompetition}
                    openCompetitionSettings={openCompetitionSettings}
                    active={false}
                  />
                )}
              </div>
              <div>
                <Button
                  onClick={() => openChooseCompetition()}
                  className="mr-3 bg-fuchsia-800"
                  disabled={!competitions}
                >
                  Zmień
                </Button>
                <Button onClick={() => openAddCompetition()} className="bg-fuchsia-800">Dodaj nowy</Button>
              </div>
            </div>

            <div className="flex gap-2 px-5 h-20 py-4">
              <RoundButton onClick={() => openProjectSettings()}>
                <CogIcon width={20} height={20} color="#86198f" />
              </RoundButton>
              <RoundButton>
                <CurrencyDollarIcon width={32} height={25} color="#86198f" />
              </RoundButton>
              <RoundButton>
                <UserIcon width={32} height={25} color="#86198f" />
              </RoundButton>
            </div>
          </div>
          <h2 className="text-base text-neutral-600 my-5">Przykłady</h2>
          <div className="flex md:flex-row flex-col gap-5">
            {exampleData.map((example, index) => (
              <ExampleItem key={index} text={example.text} />
            ))}
          </div>
        </div>
        <Chat messages={messages} />
        <div className="flex flex-col items-end justify-end w-full gap-3">
          <Button
            onClick={newChat}
            className="bg-zinc-800 text-fuchsia-500 border border-fuchsia-500 border-solid"
          >
            + Nowy czat
          </Button>
          <div className="flex flex-row w-full relative">
            <div className="flex w-full gap-5 justify-between items-center px-6 py-2 text-sm font-bold rounded-xl bg-zinc-800 text-neutral-500 max-md:flex-wrap max-md:pl-5">
              <input
                type="text"
                ref={inputRef}
                value={value}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setValue(e.target?.value)
                }
                placeholder="Napisz tutaj"
                className="bg-transparent h-full border-none focus:outline-none w-full text-neutral-500 placeholder:text-neutral-500"
              />
            </div>
            <button
              onClick={() => sendMessage()}
              className="absolute right-0 inset-y-0 mr-6"
            >
              <PaperAirplaneIcon width={20} color="#86198f" />
            </button>
          </div>
        </div>
      </div>
      <Modal
        toggleModal={toggleModal}
        setToggleModal={setToggleModal}
        title={modalTitle}
      >
        {modalType === 'project' && projects && (
          <ProjectSettings
            type={modalType}
            projects={projects}
            activeProjectId={activeProjectID}
            setActiveProjectID={setActiveProjectID}
          />
        )}
        {modalType === 'competition' && competitions && (
          <ProjectSettings
            type={modalType}
            projects={competitions}
            activeProjectId={activeCompetitionID}
            setActiveProjectID={setActiveCompetitionID}
          />
        )}
        {modalType === 'addCompetition' && (
          <ProjectSettings
            type={modalType}
            setActiveProjectID={setActiveCompetitionID}
          />
        )}
        {modalType === 'addProject' && (
          <ProjectSettings
            type={modalType}
            setActiveProjectID={setActiveCompetitionID}
          />
        )}
        {modalType === 'chooseCompetition' && competitions && (
          <div className="flex flex-col gap-5 mt-20 w-[30%] justify-center items-center">
            {competitions?.map((competition, index) => (
              <CompetitionCard
                key={index}
                project={competition}
                active={activeCompetition?._id === competition?._id}
                className="items-center justify-center h-14"
                setActiveProject={changeActiveCompetiton}
              />
            ))}
            <Button className="bg-fuchsia-800 w-full h-14">
              <p>Dodaj nowy</p>
            </Button>
          </div>
        )}
        {modalType === 'chooseProject' && projects && (
          <div className="flex flex-col gap-5 mt-20 w-[30%] justify-center items-center">
            {projects?.map((project, index) => (
              <CompetitionCard
                key={index}
                project={project}
                active={activeProject?._id === project?._id}
                className="items-center justify-center h-14"
                setActiveProject={changeActiveProject}
              />
            ))}
            <Button className="bg-fuchsia-800 w-full h-14">
              <p>Dodaj nowy</p>
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export const getServerSideProps = async ({ req }: NextPageContext) => {
  const session = await getSession({ req });
  const user = await getUser(session?.user?.email ?? '');
  const history = await getUserHistory(user?.id ?? '');
  const allProjects = await getUserProjects(user?.id ?? '');
  const fetchedProjects = allProjects?.filter(
    (project: Project) => project?.type === 'project'
  );
  console?.log(fetchedProjects);
  const fetchedCompetitions =
    allProjects &&
    allProjects?.filter(
      (competition: Project) => competition?.type === 'competition'
    );
  const fetchedActiveCompetition =
    fetchedCompetitions?.find(
      (competition: Project) =>
        competition?._id === user?.settings?.activeCompetition
    ) ?? null;
  const fetchedActiveProject =
    fetchedProjects?.find(
      (project: Project) => project?._id === user?.settings?.activeProject
    ) ?? null;

  return {
    props: {
      history,
      fetchedProjects,
      fetchedCompetitions,
      fetchedActiveCompetition,
      fetchedActiveProject,
      user
    }
  };
};

export default Dashboard;
