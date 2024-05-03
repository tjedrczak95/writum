import { Button, Label, Modal, RangeSlider, TextInput } from 'flowbite-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { RootState } from '@/lib/store';
import { FormProvider, useForm } from 'react-hook-form';
import { OpenAI } from 'llamaindex';
import { setGptSettings } from 'src/redux/slice/gptSettingsSlice';
import { toast } from 'react-toastify';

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

const SettingsModal = ({ setToggleModal, toggleModal }: ModalProps) => {
  const { gptSettings } = useAppSelector(
    (state: RootState) => state?.gptSettings
  );
  const dispatch = useAppDispatch();
  const methods = useForm<Partial<OpenAI>>({
    defaultValues: {
      ...gptSettings
    }
  });
  const submitHandler = async () => {
    dispatch(setGptSettings(methods?.getValues()));
    toast.success("Zapisano ustawienia")
    setToggleModal(false);

  };
  return (
    <Modal
      popup
      show={toggleModal}
      size="sm"
      className="bg-zinc-800 bg-opacity-50"
      onClose={() => setToggleModal(false)}
    >
      <Modal.Header className="bg-black" />
      <Modal.Body className="bg-black text-white">
        <FormProvider {...methods}>
          <div className="space-y-6 text-white gap-5">
            <h3 className="text-xl font-medium dark:text-white">
              Ustawienia AI
            </h3>
            <div>
              <div className="block text-white">
                <Label
                  htmlFor="temperature"
                  value="Temperature"
                  className="text-white"
                />
              </div>
              <RangeSlider
                max={2}
                step={0.01}
                id="temperature"
                {...methods?.register('temperature')}
              />
            </div>
            <div>
              <div className="mb-2 block text-white">
                <Label htmlFor="top-p" value="Top P" className="text-white" />
              </div>
              <RangeSlider
                max={1}
                step={0.01}
                id="top-p"
                {...methods?.register('topP')}
              />
            </div>
            <div>
              <div className="block text-white">
                <Label
                  htmlFor="timeout"
                  value="Timeout"
                  className="text-white"
                />
              </div>
              <TextInput
                type="number"
                id="timeout"
                {...methods?.register('timeout')}
              />
            </div>
            <Button
              type="submit"
              onClick={methods?.handleSubmit(submitHandler)}
              className="bg-fuchsia-800 hover:bg-fuchsia-900"         
              color="bg-red-500"          >
              Wyślij
            </Button>
          </div>
        </FormProvider>
      </Modal.Body>
    </Modal>
  );
};

export default SettingsModal;
