import { CogIcon } from '@heroicons/react/solid';

interface CompetitionCardProps {
  imageUrl: string;
  title: string;
}

export interface Competition {
  title: string;
}

const CompetitionCard = ({ title }: CompetitionCardProps) => {
  return (
    <div className="flex gap-2.5 items-center px-3 py-2.5 max-w-[300px] text-xs font-bold text-white rounded-2xl border border-fuchsia-500 border-solid bg-neutral-700">
      <h3 className="flex-auto self-stretch my-auto">{title}</h3>
      <CogIcon width={20} color="#de59ff" />
    </div>
  );
};

export default CompetitionCard;
