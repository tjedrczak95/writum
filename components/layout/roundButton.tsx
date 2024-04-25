import * as React from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>{
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined;
}

const RoundButton = ({ children, className = '', onClick }: ButtonProps) => {
  return (
    <button
      className={twMerge(`justify-center w-[45px] h-[45px] items-center flex text-base font-bold text-center text-white whitespace-nowrap bg-zinc-800 rounded-full ${className}`)}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default RoundButton;
