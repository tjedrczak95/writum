import { ReactNode, useState } from 'react';
import SettingButton from './settingButton';
import { DocumentIcon, InformationCircleIcon } from '@heroicons/react/outline';
import InfoModalPage from './infoModalPage';
import { Project } from '@/lib/api/project';
import CompetitionCard from './competitionCard';
import { useForm } from 'react-hook-form';
import { useSession } from 'next-auth/react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { RootState } from '@/lib/store';
import { setProjects } from 'src/redux/slice/projectsSlice';
import { setCompetitions } from 'src/redux/slice/competitionsSlice';
import { Avatar } from 'flowbite-react';
import { ModalType } from './settingsModal';
import { ObjectId } from 'bson';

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
  activeProject?: Project | null;
  setActiveProject?: (project: Project) => void;
  setToggleModal?: (toggle: boolean) => void;
}

const ProjectSettings = ({
  type,
  activeProject,
  setActiveProject,
  setToggleModal
}: ProjectSettingsProps) => {
  const isCompetition = type?.toLowerCase()?.includes('competition');
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const { competitions } = useAppSelector(
    (state: RootState) => state?.competitions
  );
  const addMode = type?.toLowerCase()?.includes('add');
  const dispatch = useAppDispatch();
  const [file, setFile] = useState<File>();
  const [activeID, setActiveID] = useState<string | ObjectId>(
    activeProject?._id ?? ''
  );
  const [edit, setEdit] = useState<boolean>(addMode);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();
  const user: any = session?.user;

  const { register, handleSubmit, getValues, setValue, reset } =
    useForm<Project>({
      defaultValues: {
        ...activeProject
      }
    });

  const changeSelectedProject = async (project: Project) => {
    setValue('_id', project?._id);
    setValue('documentIds', project?.documentIds);
    setValue('image', project?.image);
    setValue('industry', project?.industry);
    setValue('name', project?.name);
    setValue('type', project?.type);
    setValue('userId', project?.userId);
    setActiveID(project?._id);
  };

  const submitHandler = async () => {
    setLoading(true);
    const formData = { ...getValues() };
    let newFileURL = '';
    if (file) {
      const response = await fetch('/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filename: file.name, contentType: file.type })
      });

      if (response.ok) {
        const { url, fields } = await response.json();

        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          formData.append(key, value as string);
        });
        formData.append('file', file);

        const uploadResponse = await fetch(url, {
          method: 'POST',
          body: formData
        });

        if (uploadResponse.ok) {
          newFileURL = url + file?.name;
          setFile(undefined);
        } else {
          console.error('S3 Upload Error:', uploadResponse);
          toast.error('Upload failed.');
          setLoading(false);
          reset();
          return;
        }
      } else {
        toast.error('Failed to get pre-signed URL.');
        setLoading(false);
        reset();
        return;
      }
    }
    if (addMode) {
      formData.type =
        type?.substring(2) === 'project' ? 'project' : 'competition';
      formData.userId = user?.id;
    }
    formData.image = newFileURL === '' ? formData?.image : newFileURL;
    const result = await fetch('/api/project', {
      method: addMode ? 'POST' : 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        project: formData,
        userId: user?.id
      })
    });
    if (result.ok) {
      const { insertedId, message } = await result?.json();
      formData._id = insertedId;
      let newObjectArray = isCompetition ? [...competitions] : [...projects];
      addMode
        ? newObjectArray.push(formData)
        : (newObjectArray[
            newObjectArray?.findIndex(
              (project: Project) => project?._id === formData?._id
            )
          ] = formData);
      dispatch(
        isCompetition
          ? setCompetitions(newObjectArray)
          : setProjects(newObjectArray)
      );
      setToggleModal && setToggleModal(false);
      setLoading(false);
      reset(formData);
      setEdit(false);
      setActiveProject && setActiveProject(formData);
      toast?.success(
        `Pomyślnie ${addMode ? 'dodano' : 'edytowano'} ${
          isCompetition ? 'konkurs' : 'projekt'
        }`
      );
    } else {
      reset();
      setToggleModal && setToggleModal(false);
      setLoading(false);
      toast?.error(`Wystąpił błąd`);
    }
  };

  // const setActiveProject = (project: Project) => {
  //   setActiveProjectID(_id);
  //   let newProject = (isCompetition ? competitions : projects)?.find(
  //     (project: Project) => project?._id === _id
  //   );
  //   if (newProject) {
  //     setValue('_id', newProject?._id);
  //     setValue('image', newProject?.image);
  //     setValue('industry', newProject?.industry);
  //     setValue('name', newProject?.name);
  //     setValue('type', newProject?.type);
  //     setValue('userId', newProject?.userId);
  //   }
  // };

  const [menuPosition, setMenuPosition] = useState('info');
  return (
    <div className="w-full flex flex-row gap-10">
      <div className="flex flex-col w-fit h-fit">
        <div className="flex gap-5 max-md:flex-col max-md:gap-0">
          <nav className="flex flex-col w-fit max-md:ml-0">
            <div className="flex shrink gap-2.5 self-end text-2xl basis-auto grow-0 mb-12">
              <Avatar
                img="https://cdn.builder.io/api/v1/image/assets/TEMP/586b9cd310a396658ea38ae05b813dce097b85dec651351e10c210e90b1416b1?apiKey=964985196df6459492ace022ab7dffbe&"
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
                  {(isCompetition ? competitions : projects)?.map(
                    (project: Project, key: number) => (
                      <CompetitionCard
                        project={project}
                        key={key}
                        active={project?._id === activeID}
                        setActiveProject={changeSelectedProject}
                      />
                    )
                  )}
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
      <div className="w-[80%]">
        {(activeProject || addMode) && (
          <InfoModalPage
            type={type}
            register={register}
            submitHandler={submitHandler}
            handleSubmit={handleSubmit}
            setFile={setFile}
            loading={loading}
            getValues={getValues}
            reset={reset}
            edit={edit}
            setEdit={setEdit}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectSettings;
