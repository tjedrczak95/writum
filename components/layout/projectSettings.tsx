import { ReactNode, Suspense, useState } from 'react';
import SettingButton from './settingButton';
import { DocumentIcon, InformationCircleIcon } from '@heroicons/react/outline';
import InfoModalPage from './infoModalPage';
import { ModalType } from './modal';
import { Project } from '@/lib/api/project';
import CompetitionCard from './competitionCard';
import { useForm } from 'react-hook-form';
import { ObjectId } from 'bson';
import { useSession } from 'next-auth/react';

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

interface ProjectSettingsProps {
  type: ModalType;
  projects?: Project[];
  activeProjectId?: string | ObjectId;
  setActiveProjectID: (_id: string | ObjectId) => void;
}

const ProjectSettings = ({
  type,
  projects,
  activeProjectId,
  setActiveProjectID
}: ProjectSettingsProps) => {
  const isCompetition = type?.toLowerCase()?.includes('competition');
  const addMode = type?.toLowerCase()?.includes('add');
  const { data: session } = useSession();
  const user: any = session?.user;
  const currentProject = projects?.find(
    (project: Project) => project?._id === activeProjectId
  );

  const { register, handleSubmit, getValues, setValue } = useForm<Project>({
    defaultValues: {
      _id: currentProject?._id,
      image: currentProject?.image,
      industry: currentProject?.industry,
      name: currentProject?.name,
      type: currentProject?.type,
      userId: currentProject?.userId
    }
  });

  const submitHandler = async () => {
    const formData = { ...getValues() };
    const result = await fetch('/api/project', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        project: formData,
        userId: user?.id
      })
    });
  };

  const setActiveProject = (_id: string | ObjectId) => {
    setActiveProjectID(_id);
    let newProject = projects?.find((project: Project) => project?._id === _id);
    if (newProject) {
      setValue('_id', newProject?._id);
      setValue('image', newProject?.image);
      setValue('industry', newProject?.industry);
      setValue('name', newProject?.name);
      setValue('type', newProject?.type);
      setValue('type', newProject?.type);
      setValue('userId', newProject?.userId);
    }
  };

  const [menuPosition, setMenuPosition] = useState('info');
  return (
    <div className="w-full flex flex-row gap-10">
      <div className="flex flex-col w-fit h-fit">
        <div className="flex gap-5 max-md:flex-col max-md:gap-0">
          <nav className="flex flex-col w-fit max-md:ml-0">
            <div className="flex shrink gap-2.5 self-end text-2xl basis-auto grow-0 mb-12">
              <img
                src="https://cdn.builder.io/api/v1/image/assets/TEMP/586b9cd310a396658ea38ae05b813dce097b85dec651351e10c210e90b1416b1?apiKey=964985196df6459492ace022ab7dffbe&"
                alt="Settings icon"
                className="shrink-0 aspect-square w-[52px]"
              />
              <h1 className="flex-auto my-auto text-fuchsia-500 font-bold">
                Ustawienia {isCompetition ? 'Konkursu' : 'Projektu'}
              </h1>
            </div>
            {MenuElementsDefault && (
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
            )}
            {!addMode && (
              <>
                <hr className="shrink-0 mt-11 h-px bg-neutral-500 max-md:mt-10" />
                <h3 className="mt-8 mb-6 font-bold text-fuchsia-500">
                  Dodane {isCompetition ? 'konkursy' : 'projekty'}
                </h3>
                <div className="flex flex-col gap-5">
                  {projects?.map((project: Project, key: number) => (
                    <CompetitionCard
                      project={project}
                      key={key}
                      active={project?._id === activeProjectId}
                      setActiveProject={setActiveProject}
                    />
                  ))}
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
      <div className="w-[80%]">
        {(currentProject || addMode) && (
          <InfoModalPage
            type={type}
            project={getValues()}
            register={register}
            submitHandler={submitHandler}
            handleSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectSettings;
