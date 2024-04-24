import { Project } from '@/lib/api/project';
import { ModalType } from './modal';
import { UseFormHandleSubmit, UseFormRegister } from 'react-hook-form';
import { useState } from 'react';
import Button from './button';

interface InfoModalPageProps {
  type: ModalType;
  project: Project;
  register: UseFormRegister<Project>;
  submitHandler: () => void;
  handleSubmit: UseFormHandleSubmit<Project, undefined>;
}

const InfoModalPage = ({
  type,
  project,
  register,
  submitHandler,
  handleSubmit
}: InfoModalPageProps) => {
  const addMode = type?.toLowerCase()?.includes('add');
  const [edit, setEdit] = useState(addMode);

  return (
    <form
      className="flex flex-col text-md gap-5"
      onSubmit={handleSubmit(submitHandler)}
    >
      <div className="flex flex-row mb-12 gap-5">
        <h1 className="text-white text-xl font-bold my-auto h-[52px] items-center flex">
          Informacje ogólne
        </h1>
        {!addMode && (
          <button
            type="button"
            onClick={() => setEdit(!edit)}
            className="my-auto underline text-fuchsia-500"
          >
            Edytuj
          </button>
        )}
      </div>
      <h2 className="text-white max-md:max-w-full">
        Nazwa {type === 'project' ? 'projektu' : 'konkursu'}
      </h2>
      <input
        {...register('name')}
        disabled={!edit}
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
      />
      <h2 className="text-white max-md:max-w-full">Dla kogo</h2>
      <input
        disabled={!edit}
        {...register('industry')}
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
      />
      <h3 className="mt-7 text-white max-md:max-w-full">Ikona</h3>
      <div className="flex gap-5 justify-between mt-6 text-xl text-fuchsia-500 whitespace-nowrap w-20 h-20">
        <img
          src={project?.image}
          alt="Course icon"
          className="rounded-full border border-fuchsia-500 border-solid"
        />
      </div>
      {edit && (
        <Button type="submit" className="bg-fuchsia-800 w-fit">
          Wyślij
        </Button>
      )}
    </form>
  );
};
export default InfoModalPage;
