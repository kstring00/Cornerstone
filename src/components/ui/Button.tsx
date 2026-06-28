import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'gentle' | 'danger-soft';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variants = {
  primary:
    'bg-stone-600 text-stone-50 hover:bg-stone-700 active:bg-stone-800',
  secondary:
    'bg-stone-100 text-stone-700 hover:bg-stone-200 active:bg-stone-300',
  gentle:
    'bg-grace-100 text-grace-500 hover:bg-grace-200 active:bg-grace-300',
  'danger-soft':
    'bg-warm-100 text-warm-500 hover:bg-warm-200 active:bg-warm-300',
};

const sizes = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-5 text-lg rounded-2xl font-medium',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center transition-colors disabled:opacity-50 disabled:pointer-events-none min-h-[44px] ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
