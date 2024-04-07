import { TrashIcon } from '@heroicons/react/solid';

interface HistoryCardProps {
  name: string;
  message: string;
}

const HistoryCard = ({ name, message }: HistoryCardProps) => (
  <div className="flex flex-col px-2.5 pt-2.5 pb-4 mt-2.5 w-full rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
    <div className="flex gap-5 text-xs text-white">
      <div className="flex-auto my-auto">{name}</div>
      <TrashIcon width={15} color="#de59ff" />
    </div>
    <div className="mt-2.5 text-xs text-neutral-400">{message}</div>
  </div>
);

export default HistoryCard;
