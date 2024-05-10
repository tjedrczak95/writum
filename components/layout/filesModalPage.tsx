import { MouseEvent, useRef } from 'react';
import { ModalType } from './settingsModal';
import { Project } from '@/lib/api/project';
import FileCard from './fileCard';
import { UseFormGetValues, UseFormSetValue } from 'react-hook-form';
import { toast } from 'react-toastify';
import { RootState } from '@/lib/store';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setProjects } from 'src/redux/slice/projectsSlice';

interface FilesModalPageProps {
  type: ModalType;
  project?: Project | null;
  setValue: UseFormSetValue<Project>;
  getValues: UseFormGetValues<Project>;
}

const FilesModalPage = ({
  type,
  project,
  setValue,
  getValues
}: FilesModalPageProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { user } = useAppSelector((state: RootState) => state?.user);
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const dispatch = useAppDispatch();

  const openFileDialog = (
    e: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>
  ) => {
    e?.preventDefault();
    inputRef.current?.click();
  };

  const deleteFile = async (fileName: string) => {
    const response = await fetch('/api/file', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fileName: fileName
      })
    });
    if (response?.ok) {
      let newDocumentIds = project?.documentIds?.filter(
        (documentId) => documentId !== fileName
      );
      setValue('documentIds', newDocumentIds);
      const result = await fetch('/api/project', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project: getValues(),
          userId: user?.id
        })
      });
      let newProjects = [...projects];
      let newProjectIndex = projects?.findIndex(
        (project) => project?._id === getValues()._id
      );
      newProjects[newProjectIndex] = getValues();
      dispatch(setProjects(newProjects));
      toast.success('Pomyślnie usunięto plik');
    } else {
      toast.error('Error');
    }
  };

  return (
    <div className="flex flex-col w-full h-fit">
      <div className="flex flex-col mb-12 gap-5">
        <h1 className="text-white text-xl font-bold my-auto h-[52px] items-center flex">
          Załączniki
        </h1>
        <p className="text-white">
          Dodaj pliki tekstowe w formacie PDF obejmujące wyłącznie niezbędne
          informacje na temat konkursu (np. regulamin).
        </p>
      </div>
      <div className="flex flex-col">
        {project?.documentIds?.map((documentId, key) => (
          <FileCard fileName={documentId} key={key} deleteFile={deleteFile} />
        ))}
      </div>
    </div>
  );
};
export default FilesModalPage;
