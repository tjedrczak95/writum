import * as React from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
}

const Button = ({ children, className, ...props }: ButtonProps) => {
  return (
    <button
      {...props}
      className={twMerge(
        `justify-center px-9 h-11 text-base font-bold text-center text-white whitespace-nowrap rounded-full ${className} ${props?.disabled && 'bg-neutral-700'}`
      )}
    >
      {children}
    </button>
  );
};

export default Button;
