import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'success';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  let baseStyles = 'font-bold rounded-xl transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 flex items-center justify-center gap-2';
  let variantStyles = '';
  let sizeStyles = '';

  switch (variant) {
    case 'primary':
      variantStyles = 'bg-gradient-to-br from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg shadow-violet-200 focus:ring-violet-500';
      break;
    case 'secondary':
      variantStyles = 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm focus:ring-slate-300';
      break;
    case 'success':
      variantStyles = 'bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-100 focus:ring-emerald-500';
      break;
    case 'danger':
      variantStyles = 'bg-gradient-to-br from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white shadow-lg shadow-rose-100 focus:ring-rose-500';
      break;
    case 'outline':
      variantStyles = 'border-2 border-violet-600 text-violet-600 hover:bg-violet-50 focus:ring-violet-500';
      break;
  }

  switch (size) {
    case 'sm':
      sizeStyles = 'text-xs py-1.5 px-3';
      break;
    case 'md':
      sizeStyles = 'text-sm py-2.5 px-5';
      break;
    case 'lg':
      sizeStyles = 'text-base py-3 px-6';
      break;
  }

  return (
    <button
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;