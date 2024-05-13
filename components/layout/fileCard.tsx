import { DocumentIcon, TrashIcon } from '@heroicons/react/solid';
import { Button } from 'flowbite-react';

export interface FileCardProps {
  fileName: string;
  deleteFile: (fileName: string) => void;
}

const FileCard = ({ fileName, deleteFile }: FileCardProps) => {
  return (
    <div className="flex gap-4 items-start px-3 py-2.5 w-full h-fit relative rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
      <Button
        className="bg-fuchsia-900 hover:bg-fuchsia-900 p-2"
        color="none"
        size={0}
      >
        <DocumentIcon className='h-fit w-7' color="#3A3A3A" />
      </Button>
      <div className="flex flex-col overflow-y-hidden	w-full">
        <div className="flex gap-5 justify-between items-center text-xs text-white w-full">
          <div className='truncate max-w-[80%]'>{fileName}</div>
          <Button onClick={() => deleteFile(fileName)} size={0} className='p-0 m-0 bg-transparent hover:bg-none absolute right-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2' color='none'>
            <TrashIcon className='h-fit w-7' width={20} color="#de59ff" />
          </Button>
        </div>
        <div className="mt-2.5 text-xs text-fuchsia-500">PDF</div>
      </div>
    </div>
  );
};

export default FileCard;
