import { XIcon } from '@heroicons/react/solid';
import { twMerge } from 'tailwind-merge';

interface ModalProps {
  toggleModal: boolean;
  setToggleModal: (arg: boolean) => void;
  title?: string;
  children?: React.ReactNode;
  noTitle?: boolean;
  className?: string;
}



export type ModalType =
  'history' | 'files' | 'general' | 'competition' | 'project' | 'chooseProject' | 'chooseCompetition' | 'addCompetition' | 'addProject';

const Modal = ({
  toggleModal,
  setToggleModal,
  title,
  children,
  className
}: ModalProps) => {
  return (
    <div
      id="default-modal"
      tabIndex={-1}
      aria-hidden={toggleModal}
      className={`flex bg-zinc-800 bg-opacity-50 overflow-y-auto overflow-x-hidden fixed inset-x-0 mx-auto z-50 justify-center items-center w-full md:inset-0 max-h-full ${
        !toggleModal ? 'hidden' : ''
      }`}
    >
      <div className={twMerge(`relative p-4 w-full max-w-[80%] max-h-full ${className}`)}>
        <div className="relative bg-black rounded-lg shadow dark:bg-gray-700 rounded-[47px] p-10">
          <div className="flex items-center justify-end rounded-t absolute top-10 right-10">
            <button
              type="button"
              onClick={() => setToggleModal(false)}
              className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
              data-modal-hide="default-modal"
            >
              <XIcon color="#86198f" />
              <span className="sr-only">Close modal</span>
            </button>
          </div>
          <div className="flex items-center justify-center flex-col">
            <h3 className="text-xl font-semibold text-white dark:text-white items-center justify-center">
              {title}
            </h3>
            <div className="flex items-center justify-center w-full">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
