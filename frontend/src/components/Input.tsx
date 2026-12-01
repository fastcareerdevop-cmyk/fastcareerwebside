import React, { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, type, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const [showPassword, setShowPassword] = useState(false);
    
    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : (type || 'text');

    return (
      <div className="w-full flex flex-col mb-4">
        {label && (
          <label htmlFor={inputId} className="mb-1 text-sm font-medium text-text">
            {label}
          </label>
        )}
        <div className="relative w-full">
          <input
            id={inputId}
            type={inputType}
            ref={ref}
            className={`w-full px-4 py-2 bg-white border rounded-[.625rem] shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow
              ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}
              ${isPassword ? 'pr-10' : ''}
              ${className}
            `}
            aria-invalid={error ? true : invalid}
            aria-describedby={[describedBy, error ? errorId : undefined].filter(Boolean).join(' ') || undefined}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}
        </div>
        {error && <span id={errorId} className="text-red-500 text-xs mt-1">{error}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
