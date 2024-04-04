import * as React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement> | undefined;
}

const Button = ({ children, className = '' }: ButtonProps) => {
  return (
    <button
      className={`justify-center px-9 h-11 text-base font-bold text-center text-white whitespace-nowrap bg-fuchsia-800 rounded-2xl ${className}`}
      onClick={() => onclick}
    >
      {children}
    </button>
  );
};

export default Button;
