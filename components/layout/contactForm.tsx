import { Button, Label } from 'flowbite-react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

export interface Email {
  email: string;
  subject: string;
  message: string;
}

interface ContactForm {
  setToggleModal: (value: boolean) => void;
}

export const ContactForm = ({ setToggleModal }: ContactForm) => {
  const methods = useForm<Email>({
    defaultValues: {
      email: '',
      subject: '',
      message: ''
    }
  });

  const submitHandler = async () => {
    const formData = methods.getValues();

    const result = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ...formData
      })
    });
    const { message, error } = await result?.json();
    if (result?.ok) {
      toast.success(message);
    } else {
      toast.error(error);
    }
    setToggleModal(false);
  };
  return (
    <FormProvider {...methods}>
      <section className="dark:bg-gray-900">
        <div className="py-8 lg:py-4 px-4 mx-auto max-w-screen-md">
          <form
            className="space-y-8"
            onSubmit={methods?.handleSubmit(submitHandler)}
          >
            <h3 className="text-white font-bold text-xl flex flex-row items-center justify-center">
              Wyślij nam wiadomość, aby poprosić o dostęp
            </h3>
            <div>
              <Label
                id="email"
                className="block mb-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Email
              </Label>
              <input
                required
                {...methods?.register('email')}
                className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
              />
            </div>
            <div>
              <Label
                id="subject"
                className="block mb-2 text-sm font-medium text-white dark:text-gray-300"
              >
                Temat
              </Label>
              <input
                {...methods?.register('subject')}
                required
                className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none"
              />
            </div>
            <div className="sm:col-span-2">
              <Label
                id="message"
                className="block mb-2 text-sm font-medium text-white dark:text-gray-400"
              >
                Wiadomość
              </Label>
              <textarea
                {...methods?.register('message')}
                required
                id="message"
                rows={4}
                className="flex justify-center items-start p-2 text-md text-white rounded-xl bg-neutral-700 w-full border-none hover:border-white"
              ></textarea>
            </div>
            <Button
              type="submit"
              className="rounded-2xl text-white bg-fuchsia-800 hover:bg-fuchsia-900 h-11 mt-5 flex flex-row items-center justify-center font-bold"
              color="none"
            >
              Wyślij
            </Button>
          </form>
        </div>
      </section>
    </FormProvider>
  );
};
