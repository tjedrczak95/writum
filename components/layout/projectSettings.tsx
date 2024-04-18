import { ReactNode, useState } from 'react';
import SettingButton from './settingButton';
import { DocumentIcon, InformationCircleIcon } from '@heroicons/react/outline';
import InfoModalPage from './infoModalPage';

interface FileItemProps {
  fileName: string;
  fileType: string;
  addedBy: string;
  imageSrc: string;
  deleteImageSrc: string;
}

const ICON_WIDTH = 20;

interface MenuElement {
  id: string;
  icon: ReactNode;
  title: string;
  active: boolean;
}

const MenuElementsDefault: MenuElement[] = [
  {
    id: 'info',
    icon: <InformationCircleIcon width={ICON_WIDTH} color="black" />,
    title: 'Informacje Ogólne',
    active: true
  },
  {
    id: 'files',
    icon: <DocumentIcon width={ICON_WIDTH} color="black" />,
    title: 'Załączniki tekstowe',
    active: false
  }
];

interface ProjectSettingsProps
{
  type: "competition" | "project";
}

const ProjectSettings = ({type}: ProjectSettingsProps) => {

  const [menuPosition, setMenuPosition] = useState("info");
  return (
    <div className="w-full flex flex-row gap-10">
      <div className="flex flex-col w-fit h-screen">
        <div className="flex gap-5 max-md:flex-col max-md:gap-0">
          <nav className="flex flex-col w-fit max-md:ml-0 max-md:w-full">
            <div className="flex shrink gap-2.5 self-end text-2xl basis-auto grow-0 mb-12">
              <img
                src="https://cdn.builder.io/api/v1/image/assets/TEMP/586b9cd310a396658ea38ae05b813dce097b85dec651351e10c210e90b1416b1?apiKey=964985196df6459492ace022ab7dffbe&"
                alt="Settings icon"
                className="shrink-0 aspect-square w-[52px]"
              />
              <h1 className="flex-auto my-auto text-fuchsia-500 font-bold">
                Ustawienia {type === "competition" ? "Konkursu" : "Projektu"}
              </h1>
            </div>
            <ul className="flex flex-col gap-3 text-md font-bold">
              {MenuElementsDefault?.map((item: MenuElement, key: number) => (
                <li key={key}>
                  {
                    <SettingButton
                      title={item?.title}
                      active={menuPosition === item?.id ? true : false}
                      icon={item?.icon}
                      id={item?.id}
                      onClick={() => setMenuPosition(item?.id)}
                    />
                  }
                </li>
              ))}
            </ul>
            <hr className="shrink-0 mt-11 h-px bg-neutral-500 max-md:mt-10" />
            <h3 className="mt-9 bg-clip-text bg-[linear-gradient(180deg,#DE59FF_0%,#70058A_100%)]">
              Dodane konkursy
            </h3>
            <div className="flex gap-5 px-4 py-2.5 text-white bg-fuchsia-800 rounded-2xl border border-fuchsia-500 border-solid">
              <img
                src="https://cdn.builder.io/api/v1/image/assets/TEMP/bf6ad0d13f0192edbb011bdcfbaaaeb9d709282816d3ecfb6eb1b8bd8ab4b6b3?apiKey=964985196df6459492ace022ab7dffbe&"
                alt="HoReCa 2024 grants icon"
                className="shrink-0 rounded-full border border-fuchsia-500 border-solid aspect-square w-[41px]"
              />
              <span className="flex-auto my-auto">Dotacje HoReCa 2024</span>
            </div>
          </nav>
        </div>
      </div>
      <div>
        <InfoModalPage type={type} />
      </div>
    </div>
  );
};

export default ProjectSettings;
