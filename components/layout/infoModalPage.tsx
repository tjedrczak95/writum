import { Project } from '@/lib/api/project';
import {
  UseFormGetValues,
  UseFormHandleSubmit,
  UseFormRegister,
  UseFormReset
} from 'react-hook-form';
import { ChangeEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import RoundButton from './roundButton';
import { PlusIcon } from '@heroicons/react/solid';
import { BounceLoader } from 'react-spinners';
import { Button } from 'flowbite-react';
import { ModalType } from './settingsModal';

interface InfoModalPageProps {
  type: ModalType;
  register: UseFormRegister<Project>;
  submitHandler: () => void;
  handleSubmit: UseFormHandleSubmit<Project, undefined>;
  setFile: (file: File) => void;
  loading: boolean;
  getValues: UseFormGetValues<Project>;
  reset: UseFormReset<Project>;
  edit: boolean;
  setEdit: (state: boolean) => void;
}

const InfoModalPage = ({
  type,
  register,
  submitHandler,
  handleSubmit,
  setFile,
  loading,
  getValues,
  reset,
  edit,
  setEdit
}: InfoModalPageProps) => {
  const addMode = type?.toLowerCase()?.includes('add');
  const [image, setImage] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const openFileDialog = (
    e: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>
  ) => {
    e?.preventDefault();
    inputRef.current?.click();
  };

  const toggleEditor = () => {
    edit && reset();
    setEdit(!edit);
    setImage(undefined);
  };

  const loadImage = (e: ChangeEvent<HTMLInputElement>) => {
    if (e?.target?.files) {
      const imageURL = URL.createObjectURL(e?.target?.files[0]);
      setImage(imageURL);
      setFile(e?.target?.files[0]);
    }
  };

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
            onClick={() => toggleEditor()}
            className="my-auto underline text-fuchsia-500"
          >
            {edit ? 'Zakończ edycję' : 'Edytuj'}
          </button>
        )}
      </div>
      <h2 className="text-white max-md:max-w-full">
        Nazwa{' '}
        {type?.toLowerCase().includes('project') ? 'projektu' : 'konkursu'}
      </h2>
      <input
        {...register('name')}
        disabled={!edit}
        required
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
      />
      <h2 className="text-white max-md:max-w-full">Dla kogo</h2>
      <input
        disabled={!edit}
        {...register('industry')}
        required
        className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
      />
      <div className="flex flex-row justify-between items-center">
        <div className="flex flex-col gap-5">
          <div className="flex flex-row gap-5">
            <h3 className="text-white max-md:max-w-full items-center">Ikona</h3>
            {(edit && !addMode) && (
              <button
                type="button"
                onClick={(e) => openFileDialog(e)}
                className="underline text-fuchsia-500"
              >
                Prześlij
              </button>
            )}
          </div>
          <div className="flex gap-5 justify-between text-xl text-fuchsia-500 whitespace-nowrap w-20 h-20">
            {!image && addMode && (
              <RoundButton
                onClick={(e) => openFileDialog(e)}
                className="bg-fuchsia-800 w-14 h-14"
                type="button"
              >
                <PlusIcon width={20} />
              </RoundButton>
            )}
            {(image ?? getValues('image')) && (
              <img
                src={image ?? getValues('image')}
                alt="Course icon"
                className="rounded-full border border-fuchsia-500 border-solid"
              />
            )}
          </div>
          <input
            type="file"
            className="hidden"
            ref={inputRef}
            onChange={(e) => loadImage(e)}
          />
        </div>
        {edit && (
          <Button
            type="submit"
            disabled={loading}
            color="none"
            className="bg-fuchsia-800 w-fit hover:bg-fuchsia-900 text-white font-bold"
          >
            {loading ? <BounceLoader color="white" size={20} /> : 'Wyślij'}
          </Button>
        )}
      </div>
    </form>
  );
};
export default InfoModalPage;
