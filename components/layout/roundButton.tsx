import * as React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined;
}

const RoundButton = ({ children, className = '', onClick }: ButtonProps) => {
  return (
    <button
      className={`justify-center w-[45px] h-[45px] items-center flex text-base font-bold text-center text-white whitespace-nowrap bg-zinc-800 rounded-full ${className}`}
      onClick={() => onClick}
    >
      {children}
    </button>
  );
};

export default RoundButton;
