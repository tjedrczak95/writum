import {
  Button,
  Label,
  Modal,
  RangeSlider,
  TextInput,
  Tooltip
} from 'flowbite-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { RootState } from '@/lib/store';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { DEFAULT_GPT_SETTINGS, GPT_Settings } from 'pages/_app';
import { setUser } from 'src/redux/slice/userSlice';
import { useEffect, useRef, useState } from 'react';
import { InformationCircleIcon } from '@heroicons/react/solid';

interface ModalProps {
  toggleModal: boolean;
  setToggleModal: (arg: boolean) => void;
  title?: string;
  children?: React.ReactNode;
  noTitle?: boolean;
  className?: string;
}

export type ModalType =
  | 'history'
  | 'files'
  | 'general'
  | 'competition'
  | 'project'
  | 'chooseProject'
  | 'chooseCompetition'
  | 'addCompetition'
  | 'addProject';

const SettingsModal = ({ setToggleModal, toggleModal }: ModalProps) => {
  const { user } = useAppSelector((state: RootState) => state?.user);
  const [temperature, setTemperature] = useState(
    user?.settings?.gptSettings?.temperature?.toString() ??
      DEFAULT_GPT_SETTINGS?.temperature?.toString()
  );
  const [topP, setTopP] = useState(
    user?.settings?.gptSettings?.topP?.toString() ??
      DEFAULT_GPT_SETTINGS?.topP?.toString()
  );
  const dispatch = useAppDispatch();
  const ref = useRef<HTMLInputElement>(null);
  const methods = useForm<GPT_Settings>({
    defaultValues: {
      ...user?.settings?.gptSettings
    }
  });
  const submitHandler = async () => {
    const result = await fetch('/api/user', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user: {
          ...user,
          settings: {
            ...user?.settings,
            gptSettings: {
              ...methods?.getValues(),
              temperature: parseInt(
                methods?.getValues()?.temperature?.toString() ?? '0'
              ),
              topP: parseInt(methods?.getValues()?.topP?.toString() ?? '0')
            }
          }
        }
      })
    });

    if (result?.ok) {
      dispatch(
        setUser({
          ...user,
          settings: { ...user?.settings, gptSettings: methods?.getValues() }
        })
      );
      toast.success('Zapisano ustawienia');
    } else {
      toast.error('Wystąpił błąd');
      let error = await result?.json();
      console.error(error);
    }
    setToggleModal(false);
  };

  useEffect(() => {
    methods.setValue('temperature', user?.settings?.gptSettings?.temperature);
    methods.setValue('topP', user?.settings?.gptSettings?.topP);
    setTemperature(user?.settings?.gptSettings?.temperature?.toString());
    setTopP(user?.settings?.gptSettings?.topP?.toString());
  }, [user]);
  return (
    <Modal
      popup
      show={toggleModal}
      size="sm"
      className="bg-zinc-800 bg-opacity-90"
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
              <div className="text-white w-full flex flex-row justify-between">
                <div className="flex flex-row gap-2 items-center">
                  <Label
                    htmlFor="temperature"
                    value="Temperature"
                    className="text-white"
                  />
                  <Tooltip
                    content="
Kontroluje losowość: Obniżenie powoduje mniej losowych odpowiedzi. W miarę zbliżania się do zera model stanie się deterministyczny i powtarzalny."
                    style="light"
                  >
                    <InformationCircleIcon color="white" className="w-5" />
                  </Tooltip>
                </div>
                <Label
                  htmlFor="temperature"
                  value={temperature?.toString()}
                  className="text-white"
                />
              </div>
              <RangeSlider
                max={2}
                step={0.01}
                id="temperature"
                required
                {...methods?.register('temperature')}
                onChange={(e) => setTemperature(e?.target?.value ?? '')}
              />
            </div>
            <div>
              <div className="text-white w-full flex flex-row justify-between">
                <div className="flex flex-row gap-2 items-center">
                  <Label htmlFor="top-p" value="Top P" className="text-white" />
                  <Tooltip
                    content="Kontroluje różnorodność poprzez próbkowanie jądra: 0,5 oznacza, że brana jest pod uwagę połowa wszystkich opcji ważonych prawdopodobieństwem."
                    style="light"
                  >
                    <InformationCircleIcon color="white" className="w-5" />
                  </Tooltip>
                </div>
                <Label
                  htmlFor="top-p"
                  value={topP?.toString()}
                  className="text-white"
                />
              </div>
              <RangeSlider
                max={1}
                step={0.01}
                id="top-p"
                {...methods?.register('topP')}
                onChange={(e) => setTopP(e?.target?.value ?? '')}
              />
            </div>
            <Button
              type="submit"
              onClick={methods?.handleSubmit(submitHandler)}
              className="bg-fuchsia-800 hover:bg-fuchsia-900"
              color="bg-red-500"
            >
              Wyślij
            </Button>
          </div>
        </FormProvider>
      </Modal.Body>
    </Modal>
  );
};

export default SettingsModal;
