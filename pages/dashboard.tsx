import ExampleItem from '@/components/exampleItem';
import Logo from '@/components/icons/logo';
import Avatar from '@/components/layout/avatar';
import Button from '@/components/layout/button';
import CompetitionCard from '@/components/layout/competitionCard';
import Panel from '@/components/layout/panel';
import RoundButton from '@/components/layout/roundButton';
import {
  CogIcon,
  CurrencyDollarIcon,
  PaperAirplaneIcon,
  UserIcon
} from '@heroicons/react/solid';
import { Document } from 'llamaindex';
import { useSession } from 'next-auth/react';
import { useRef, useState } from 'react';

interface ChatMessageProps {
  children: React.ReactNode;
  type: 'question' | 'response';
}

const Message = ({ children, type }: ChatMessageProps) => {
  const { data: session } = useSession();
  return (
    <div className="flex gap-5 text-sm text-white max-w-[694px] max-md:flex-wrap">
      {type === 'question' ? (
        <Avatar src={session?.user?.image} alt="User avatar" />
      ) : (
        <Logo className="w-11" />
      )}
      <div
        className={`grow justify-center items-start px-5 py-4 rounded-3xl w-fit max-md:pr-5 max-md:max-w-full ${
          type === 'question' ? 'bg-neutral-600' : 'bg-fuchsia-800'
        }`}
      >
        {children}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [documents, setDocuments] = useState<Document[]>();
  const inputRef = useRef<HTMLInputElement>(null);
  const sendMessage = async () => {
    const query = inputRef?.current?.value;
    const result = await fetch('/api/query', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query
      })
    });
    console?.log(result);
  };
  const cards = [
    {
      imageUrl:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/cad0c5c410d2535e85a65449fe7fbe0326523253a0b973e4cda19a49d48dd08f?apiKey=964985196df6459492ace022ab7dffbe&',
      title: 'Dotacje HoReCa 2024'
    }
    // Add more card data as needed
  ];
  const images = [
    {
      src: 'https://cdn.builder.io/api/v1/image/assets/TEMP/cf5e22fab68897fb2ed2c2eefa7151417bdc90231f90196988ed7825a41d2c55?apiKey=964985196df6459492ace022ab7dffbe&',
      alt: 'Image 1'
    },
    {
      src: 'https://cdn.builder.io/api/v1/image/assets/TEMP/ecd810061631be15c97f5f6561058aae52f6674c077c1b9e3fd88f39d5a2a928?apiKey=964985196df6459492ace022ab7dffbe&',
      alt: 'Image 2'
    },
    {
      src: 'https://cdn.builder.io/api/v1/image/assets/TEMP/898c3f7523c12f2b85a6bdbe2257ec1df87749bd7682651320c5ea2db1711c87?apiKey=964985196df6459492ace022ab7dffbe&',
      alt: 'Image 3'
    }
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
      <Panel setDocuments={setDocuments} />
      <div className="flex gap-5 max-md:flex-wrap w-full items-start justify-between flex-col h-full">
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
              <RoundButton>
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
        <div className="flex gap-3 flex-col justify-end items-end h-full">
          <Message type="question">
            Przedstaw opis działalności gospodarczej.
          </Message>
          <Message type="response">
            Przedstaw opis działalności gospodarczej.
          </Message>
        </div>
        <div className="flex flex-col items-end justify-end w-full gap-3">
          <Button className="bg-zinc-800 text-fuchsia-500 border border-fuchsia-500 border-solid">
            + Nowy czat
          </Button>
          <div className="flex flex-row w-full relative">
            <div className="flex w-full gap-5 justify-between items-center px-6 py-2 text-sm font-bold rounded-xl bg-zinc-800 text-neutral-500 max-md:flex-wrap max-md:pl-5">
              <input
                type="text"
                ref={inputRef}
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
    </div>
  );
};

export default Dashboard;
