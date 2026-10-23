import React, { forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helpText?: string;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helpText,
      leftAddon,
      rightAddon,
      className,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helpId = `${inputId}-help`;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-gray-700 select-none"
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div
          className={cn(
            'flex items-center rounded-lg border bg-white transition-colors focus-within:ring-2 overflow-hidden',
            error
              ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-200'
              : 'border-gray-300 focus-within:border-brand-600 focus-within:ring-brand-100',
            disabled && 'bg-gray-50 opacity-60 cursor-not-allowed'
          )}
        >
          {leftAddon && (
            <div className="flex items-center pl-3 pr-1 text-gray-400 text-sm">
              {leftAddon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helpText ? helpId : undefined}
            className={cn(
              'w-full px-3 py-2 text-sm text-gray-900 bg-transparent placeholder-gray-400 focus:outline-none disabled:cursor-not-allowed',
              className
            )}
            {...props}
          />
          {rightAddon && (
            <div className="flex items-center pr-3 pl-1 text-gray-400 text-sm">
              {rightAddon}
            </div>
          )}
        </div>
        {error ? (
          <p id={errorId} className="text-xs text-red-600 font-medium">
            {error}
          </p>
        ) : helpText ? (
          <p id={helpId} className="text-xs text-gray-500">
            {helpText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
