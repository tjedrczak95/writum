import { Project } from '@/lib/api/project';
import { CogIcon } from '@heroicons/react/solid';
import { ObjectId } from 'bson';
import { twMerge } from 'tailwind-merge';

interface CompetitionCardProps {
  project?: Project;
  active: boolean;
  openCompetitionSettings?: () => void;
  setActiveProject?: (_id: string | ObjectId) => void;
  className?: string;
}

export interface Competition {
  title: string;
}

const CompetitionCard = ({
  active,
  className,
  project,
  openCompetitionSettings,
  setActiveProject
}: CompetitionCardProps) => {
  return (
    <div
      onClick={() =>
        setActiveProject && project && setActiveProject(project?._id)
      }
      className={twMerge(
        `flex gap-2.5 items-center px-3 py-2.5 w-full text-xs font-bold text-white rounded-2xl border border-fuchsia-500 border-solid bg-neutral-700 ${className} ${
          active && 'bg-fuchsia-900'
        }`
      )}
    >
      <img
        src={project?.image}
        alt=""
        className="shrink-0 rounded-full border border-fuchsia-500 border-solid w-10 h-10"
      />
      <h3 className="flex-auto self-stretch my-auto">{project?.name}</h3>
      {openCompetitionSettings && (
        <button onClick={() => openCompetitionSettings()}>
          <CogIcon width={20} color="#de59ff" />
        </button>
      )}
    </div>
  );
};

export default CompetitionCard;
