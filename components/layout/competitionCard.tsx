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
  setActiveProject?: (project: Project) => void;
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
        className="flex flex-row justify-between items-center grow gap-3 w-1/6"
        onClick={() => setActiveProject && project && setActiveProject(project)}
      >
        {!project?.image ? (
          <PhotographIcon className='w-fit max-w-7' />
        ) : (
          <img
            src={project?.image}
            alt=""
            className="rounded-full border border-fuchsia-500 border-solid w-7 h-7"
          />
        )}
        <h3 className="flex-auto self-stretch my-auto truncate w-fit">{project?.name}</h3>
      </div>
      {openCompetitionSettings && (
        <button onClick={() => openCompetitionSettings()}>
          <CogIcon width={20} color="#de59ff" />
        </button>
      )}
      {deleteProject && (
        <button
          onClick={() => deleteProject(project?._id ?? '', project?.type ?? '')}
          className='w-7 justify-end flex'
        >
          <TrashIcon width={20} color="#de59ff" />
        </button>
      )}
    </div>
  );
};

export default CompetitionCard;
