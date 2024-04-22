import * as React from 'react';
import { twMerge } from 'tailwind-merge';

interface IconProps {
  children: React.ReactNode;
  className?: string;
}

const RoundIcon = ({ children, className = '' }: IconProps) => {
  return (
    <div
      className={twMerge(
        `justify-center w-[45px] h-[45px] items-center flex text-base font-bold text-center text-white whitespace-nowrap bg-zinc-800 rounded-full ${className}`
      )}
    >
      {children}
    </div>
  );
};

export default RoundIcon;
