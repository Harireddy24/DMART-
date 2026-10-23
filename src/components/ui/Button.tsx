import React, { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const variantStyles = {
      primary:
        'bg-brand-600 hover:bg-brand-700 text-white shadow-sm active:bg-brand-800 disabled:bg-brand-300',
      secondary:
        'bg-accent-600 hover:bg-accent-700 text-white shadow-sm active:bg-accent-800 disabled:bg-accent-300',
      outline:
        'border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 active:bg-gray-100 disabled:opacity-50',
      ghost:
        'text-gray-700 hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50',
      danger:
        'bg-red-600 hover:bg-red-700 text-white shadow-sm active:bg-red-800 disabled:bg-red-300',
    };

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-xs font-medium gap-1.5 rounded-md',
      md: 'px-4 py-2 text-sm font-semibold gap-2 rounded-lg',
      lg: 'px-6 py-3 text-base font-semibold gap-2.5 rounded-lg',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center transition-all duration-150 select-none focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:cursor-not-allowed',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
