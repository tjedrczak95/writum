import { HistoryProps } from '@/lib/api/history';
import { HISTORY_MESSAGE_DISPLAY_LIMIT } from '@/lib/constants';
import { TrashIcon } from '@heroicons/react/solid';

interface HistoryCardProps {
  historyElement: HistoryProps;
  deleteHistoryElement: (historyElement: HistoryProps) => void;
}

const HistoryCard = ({
  historyElement,
  deleteHistoryElement
}: HistoryCardProps) => (
  <div className="flex flex-col px-2.5 pt-2.5 pb-4 mt-2.5 w-full rounded-xl border border-fuchsia-900 border-solid bg-neutral-700">
    <div className="flex gap-5 text-xs text-white">
      <div className="flex-auto my-auto">
        {historyElement?.messages[0]?.content?.slice(
          0,
          HISTORY_MESSAGE_DISPLAY_LIMIT
        ) + (historyElement?.messages[0]?.content?.length > 125 ? '...' : '') ??
          ''}
      </div>
      <button onClick={() => deleteHistoryElement(historyElement)}>
        <TrashIcon width={15} color="#de59ff" />
      </button>
    </div>
    <div className="mt-2.5 text-xs text-neutral-400">
      {historyElement?.messages[1]?.content?.slice(
        0,
        HISTORY_MESSAGE_DISPLAY_LIMIT
      ) + (historyElement?.messages[1]?.content?.length > 125 ? '...' : '') ??
        ''}
    </div>
  </div>
);

export default HistoryCard;
