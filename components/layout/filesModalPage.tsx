import { MouseEvent, useRef } from 'react';
import { ModalType } from './settingsModal';
import { Project } from '@/lib/api/project';
import FileCard from './fileCard';
import { UseFormGetValues, UseFormSetValue } from 'react-hook-form';
import { toast } from 'react-toastify';
import { RootState } from '@/lib/store';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setProjects } from 'src/redux/slice/projectsSlice';
import { Button } from 'flowbite-react';
import { Refine } from 'llamaindex';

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
  const { user } = useAppSelector((state: RootState) => state?.user);
  const { projects } = useAppSelector((state: RootState) => state?.projects);
  const dispatch = useAppDispatch();
  const ref = useRef<HTMLInputElement>(null);

  const openFileDialog = (
    e: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>
  ) => {
    e?.preventDefault();
    ref.current?.click();
  };

  const loadFiles = async () => {
    const formData = new FormData();
    const files = ref?.current?.files;
    const fileNames: string[] = [];
    files &&
      Object.values(files).forEach((file) => {
        formData.append('file', file);
        fileNames?.push(file?.name);
      });

    /* Send request to our api route */
    const uploadPromise = fetch('/api/uploadFiles', {
      method: 'POST',
      body: formData
    });

    const response = await toast.promise(uploadPromise, {
      pending: 'Wgrywanie plików',
      success: 'Pomyślnie wgrano pliki',
      error: 'Błąd'
    });

    if (response?.ok) {
      const databasePromise = fetch('/api/readTempDirectory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          project: { ...project },
          userId: project?.userId
        })
      });

      const response = await toast.promise(databasePromise, {
        pending: 'Wgrywanie plików',
        success: 'Pomyślnie wgrano pliki',
        error: 'Błąd'
      });
      if (response?.ok) {
        let newDocumentIds = project?.documentIds;
        newDocumentIds?.push(...fileNames);
        setValue('documentIds', newDocumentIds);
        let newProjects = [...projects];
        let newProjectIndex = projects?.findIndex(
          (project) => project?._id === getValues()._id
        );
        newProjects[newProjectIndex] = getValues();
        dispatch(setProjects(newProjects));
      }
    }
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
      if (result?.ok) {
        let newProjects = [...projects];
        let newProjectIndex = projects?.findIndex(
          (project) => project?._id === getValues()._id
        );
        newProjects[newProjectIndex] = getValues();
        dispatch(setProjects(newProjects));
        toast.success('Pomyślnie usunięto plik');
      } else {
        toast.error('Error updating project');
        console?.error('Error updating project');
      }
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
          informacje na temat konkursu/projektu (np. regulamin).
        </p>
      </div>
      <div className="grid grid-cols-2 gap-5 overflow-y-auto">
        {project?.documentIds?.map((documentId, key) => (
          <FileCard fileName={documentId} key={key} deleteFile={deleteFile} />
        ))}
      </div>
      <div className="flex flex-row items-center justify-center">
        {' '}
        {type?.includes('add') ? (
          <p className='text-white'>Pliki będzie można przesłać po dodaniu projektu/konkursu</p>
        ) : (
          <Button
            className="rounded-2xl text-white bg-fuchsia-800 hover:bg-fuchsia-900 h-11 mt-5 flex flex-row items-center justify-center font-bold"
            color="fuchsia"
            onClick={openFileDialog}
          >
            Prześlij pliki
          </Button>
        )}
      </div>
      <input
        type="file"
        ref={ref}
        accept=".PDF"
        className="hidden"
        multiple
        onChange={() => loadFiles()}
      />
    </div>
  );
};
export default FilesModalPage;
