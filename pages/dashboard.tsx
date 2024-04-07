import ExampleItem from '@/components/exampleItem';
import SettingsIcon from '@/components/icons/settings';
import Button from '@/components/layout/button';
import Panel from '@/components/layout/panel';
import * as React from 'react';

interface DotacjeHoReCaCardProps {
  imageUrl: string;
  title: string;
}

const DotacjeHoReCaCard: React.FC<DotacjeHoReCaCardProps> = ({
  imageUrl,
  title
}) => {
  return (
    <div className="flex gap-2.5 items-center px-3 py-2.5 max-w-[300px] text-xs font-bold text-white rounded-2xl border border-fuchsia-500 border-solid bg-neutral-700">
      <img
        src={imageUrl}
        alt=""
        className="shrink-0 self-start w-7 rounded-full aspect-square"
      />
      <h3 className="flex-auto self-stretch my-auto">{title}</h3>
      <SettingsIcon />
    </div>
  );
};

function Dashboard() {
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
      <Panel />
      <div className="flex gap-5 max-md:flex-wrap w-full items-start justify-between flex-col h-full">
        <div>
          <div className="flex flex-row w-full">
            <div className="grow flex items-center justify-between p-8 text-xl font-bold text-white whitespace-nowrap rounded-3xl bg-zinc-800 h-20 max-md:px-5 max-md:max-w-full">
              <div className="flex flex-row items-center">
                <p className="mr-5">Konkurs: </p>
                {cards.map((card, index) => (
                  <DotacjeHoReCaCard
                    key={index}
                    imageUrl={card.imageUrl}
                    title={card.title}
                  />
                ))}
              </div>
              <div>
                <Button className="mr-3">Zmień</Button>
                <Button>Dodaj nowy</Button>
              </div>
            </div>

            <div className="flex gap-2 px-5 h-20 py-4">
              <Button><SettingsIcon width={32} height={32} /></Button>
              <SettingsIcon width={32} height={32} />
              <SettingsIcon width={32} height={32} />
            </div>
          </div>
          <h2 className="text-base text-neutral-600 my-5">Przykłady</h2>
          <div className="flex md:flex-row flex-col gap-5">
            {exampleData.map((example, index) => (
              <ExampleItem
                key={index}
                imageSrc={example.imageSrc}
                text={example.text}
              />
            ))}
          </div>
        </div>
        <div className="flex flex-row items-end justify-end w-full">
          <Button>Asssa</Button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
