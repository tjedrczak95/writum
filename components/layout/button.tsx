import * as React from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined;
}

const Button = ({ children, className = '' }: ButtonProps) => {
  return (
    <button
      className={twMerge(
        `justify-center px-9 h-11 text-base font-bold text-center text-white whitespace-nowrap rounded-2xl ${className}`
      )}
      onClick={() => onclick}
    >
      {children}
    </button>
  );
};

export default Button;
