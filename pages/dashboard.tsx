import ExampleItem from '@/components/exampleItem';
import Button from '@/components/layout/button';
import Chat from '@/components/layout/chat';
import CompetitionCard from '@/components/layout/competitionCard';
import { MessageProps } from '@/components/layout/message';
import Modal, { ModalType } from '@/components/layout/modal';
import Panel from '@/components/layout/panel';
import ProjectSettings from '@/components/layout/projectSettings';
import RoundButton from '@/components/layout/roundButton';
import { getUserHistory } from '@/lib/api/history';
import {
  CogIcon,
  CurrencyDollarIcon,
  PaperAirplaneIcon,
  UserIcon
} from '@heroicons/react/solid';
import { ChatHistory } from 'llamaindex';
import { InferGetServerSidePropsType, NextPageContext } from 'next';
import { getSession, useSession } from 'next-auth/react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';

const Dashboard = ({
  history
}: InferGetServerSidePropsType<typeof getServerSideProps>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: session } = useSession();

  const [messages, setMessages] = useState<MessageProps[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistory>();
  const [message, setMessage] = useState<MessageProps>();
  const [sended, setSended] = useState<boolean>(false);
  const [toggleModal, setToggleModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Historia czatu');
  const [modalType, setModalType] = useState<ModalType>();
  const [value, setValue] = useState('');

  const openSettingsProject = () => {
    setModalTitle('Ustawienia projektu');
    setModalType('competition');
    setToggleModal(true);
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
        chatHistory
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
      setChatHistory(response?.payload?.chatHistory);
    }
  };

  const newChat = async () => {
    setMessage(undefined);
    setSended(true);
    setChatHistory(undefined);
    const result = await fetch('/api/saveHistory', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chatHistory: chatHistory,
        userId: session?.user?.name,
        data: new Date().getMilliseconds().toString()
      })
    });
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
  }, [message, messages]);
  const cards = [
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/cad0c5c410d2535e85a65449fe7fbe0326523253a0b973e4cda19a49d48dd08f?apiKey=964985196df6459492ace022ab7dffbe&',
      title: 'Dotacje HoReCa 2024'
    }
    // Add more card data as needed
  ];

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
      <Panel history={history} />
      <div className="flex gap-5 max-md:flex-wrap w-full items-start justify-between flex-col">
        <div>
          <div className="flex flex-row w-full">
            <div className="grow flex items-center justify-between p-8 text-xl font-bold text-white whitespace-nowrap rounded-3xl bg-zinc-800 h-20 max-md:px-5 max-md:max-w-full">
              <div className="flex flex-row items-center">
                <p className="mr-5">Konkurs: </p>
                {cards.map((card, index) => (
                  <CompetitionCard
                    key={index}
                    imageUrl={card.imageUrl}
                    title={card.title}
                  />
                ))}
              </div>
              <div>
                <Button className="mr-3 bg-fuchsia-800">Zmień</Button>
                <Button className="bg-fuchsia-800">Dodaj nowy</Button>
              </div>
            </div>

            <div className="flex gap-2 px-5 h-20 py-4">
              <RoundButton onClick={() => openSettingsProject()}>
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
        noTitle
      >
        {(modalType === 'competition' || modalType === 'project') && (
          <ProjectSettings type={modalType} />
        )}
      </Modal>
    </div>
  );
};

export const getServerSideProps = async ({ req }: NextPageContext) => {
  const session = await getSession({ req });
  const user: any = session?.user;
  const history = await getUserHistory(user?.id);
  return {
    props: {
      history
    }
  };
};

export default Dashboard;
