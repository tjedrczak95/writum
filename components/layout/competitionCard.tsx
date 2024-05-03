import { Project, deleteProject } from '@/lib/api/project';
import { CogIcon, PhotographIcon, TrashIcon } from '@heroicons/react/solid';
import { ObjectId } from 'bson';
import { twMerge } from 'tailwind-merge';
import { Avatar } from 'flowbite-react';

interface CompetitionCardProps {
  project?: Project;
  active: boolean;
  openCompetitionSettings?: () => void;
  deleteProject?: (_id: string | ObjectId, type: string) => void;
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
  setActiveProject,
  deleteProject
}: CompetitionCardProps) => {
  return (
    <div
      className={twMerge(
        `flex gap-2.5 items-center px-3 py-2 w-full text-xs font-bold text-white rounded-2xl border border-fuchsia-500 border-solid bg-neutral-700 ${className} ${
          active && 'bg-fuchsia-900'
        }`
      )}
    >
      <div
      className='flex flex-row justify-between items-center grow gap-3'
        onClick={() =>
          setActiveProject && project && setActiveProject(project?._id)
        }
      >
        {!project?.image ? (
          <PhotographIcon width={20} />
        ) : (
          <Avatar
            img={project?.image}
            alt=""
            size='sm'
            className="rounded-full border border-fuchsia-500 border-solid"
            rounded
          />
        )}
        <h3 className="flex-auto self-stretch my-auto">{project?.name}</h3>
      </div>
      {openCompetitionSettings && (
        <button onClick={() => openCompetitionSettings()}>
          <CogIcon width={20} color="#de59ff" />
        </button>
      )}
      {deleteProject && (
        <button
          onClick={() => deleteProject(project?._id ?? '', project?.type ?? '')}
        >
          <TrashIcon width={20} color="#de59ff" />
        </button>
      )}
    </div>
  );
};

export default CompetitionCard;
