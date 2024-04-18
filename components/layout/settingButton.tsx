import { InformationCircleIcon } from '@heroicons/react/solid';
import { ReactNode } from 'react';
import RoundButton from './roundButton';

interface SettingButtonProps {
  title: string;
  className?: string;
  icon?: ReactNode;
  titleClassName?: string;
  active: boolean;
  id: string;
  onClick: (v: any) => void;
}

const SettingButton = ({
  title,
  className,
  icon,
  titleClassName,
  active,
  id,
  onClick
}: SettingButtonProps) => {
  return (
    <button onClick={onClick} id={id} className={`flex flex-row rounded-full p-2 ${active && 'bg-neutral-500'} w-full gap-2 ${className}`}>
      <RoundButton className={`bg-fuchsia-500 w-[30px] h-[30px]`}>{icon}</RoundButton>
      <span className={`flex-auto my-auto items-start m-0 justify-start flex ${!active ? 'text-white' : 'text-black'} ${titleClassName}`}>{title}</span>
    </button>
  );
};

export default SettingButton;
