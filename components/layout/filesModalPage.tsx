import { MouseEvent, useRef } from 'react';
import { ModalType } from './settingsModal';
import { Project } from '@/lib/api/project';
import FileCard from './fileCard';

interface FilesModalPageProps {
  type: ModalType;
  project?: Project | null;
}

const FilesModalPage = ({ type, project }: FilesModalPageProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const openFileDialog = (
    e: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>
  ) => {
    e?.preventDefault();
    inputRef.current?.click();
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
          <FileCard fileName={documentId} key={key} />
        ))}
      </div>
    </div>
  );
};
export default FilesModalPage;
