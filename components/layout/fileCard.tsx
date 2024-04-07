import { DocumentIcon, FilterIcon, TrashIcon } from '@heroicons/react/solid';
import Button from './button';

interface FileCardProps {
  title: string;
  type: string;
  addedBy: string;
  imageUrl: string;
}

const FileCard = ({ title, type, addedBy, imageUrl }: FileCardProps) => (
  <div className="flex gap-4 items-start px-3 py-2.5 h-full mt-2 rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
    <Button className="bg-fuchsia-900 h-full p-2">
      <DocumentIcon width={40} color="#3A3A3A" />
    </Button>
    <div className="flex flex-col w-full">
      <div className="flex gap-5 justify-between text-xs text-white whitespace-nowrap">
        <div>{title}</div>
        <TrashIcon width={15} color="#de59ff" />
      </div>
      <div className="mt-2.5 text-xs text-fuchsia-500">
        {type} Dodał: <span className="text-fuchsia-500">{addedBy}</span>
      </div>
    </div>
  </div>
);

export default FileCard;
