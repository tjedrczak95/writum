import { DocumentIcon, TrashIcon } from '@heroicons/react/solid';
import { Button } from 'flowbite-react';

export interface FileCardProps {
  fileName: string;
  deleteFile: (fileName: string) => void;
}

const FileCard = ({ fileName, deleteFile }: FileCardProps) => {
  return (
    <div className="flex gap-4 items-start px-3 py-2.5 h-full mt-2 rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
      <Button
        className="bg-fuchsia-900 h-full p-2 hover:bg-fuchsia-900"
        color="none"
      >
        <DocumentIcon width={40} color="#3A3A3A" />
      </Button>
      <div className="flex flex-col w-full">
        <div className="flex gap-5 justify-between text-xs text-white whitespace-nowrap">
          <div>{fileName}</div>
          <button onClick={() => deleteFile(fileName)}>
            <TrashIcon width={15} color="#de59ff" />
          </button>
        </div>
        <div className="mt-2.5 text-xs text-fuchsia-500">PDF</div>
      </div>
    </div>
  );
};

export default FileCard;
