import { HISTORY_MESSAGE_DISPLAY_LIMIT } from '@/lib/constants';
import { TrashIcon } from '@heroicons/react/solid';
import { History } from 'src/redux/slice/historySlice';

interface HistoryCardProps {
  historyElement: History;
  deleteHistoryElement: (historyElement: History) => void;
  openHistory: (historyElement: History) => void;
  closeModal?: (value: boolean) => void;
}

const HistoryCard = ({
  historyElement,
  deleteHistoryElement,
  openHistory,
  closeModal
}: HistoryCardProps) => (
  <div
    className="flex relative cursor-pointer flex-col p-2.5 pr-8 mt-2.5 w-full rounded-xl border border-fuchsia-900 border-solid bg-neutral-700"
    onClick={() => {
      openHistory(historyElement);
      closeModal && closeModal(false);
    }}
  >
    <div className="flex gap-5 text-xs text-white">
      <div className="flex-auto my-auto truncate">
        {historyElement?.messages[0]?.content}
      </div>
    </div>
    <div className="mt-2.5 text-xs text-neutral-400 truncate">
      {historyElement?.messages[1]?.content}
    </div>
    <button
      onClick={() => deleteHistoryElement(historyElement)}
      className="absolute right-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
    >
      <TrashIcon className="w-5 h-5" color="#de59ff" />
    </button>
  </div>
);

export default HistoryCard;
