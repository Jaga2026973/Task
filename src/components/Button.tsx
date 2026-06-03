import { forwardRef, type ButtonHTMLAttributes } from 'react';
import './Button.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
        const classNames = [
            'btn',
            `btn-${variant}`,
            `btn-${size}`,
            isLoading ? 'btn-loading' : '',
            className,
        ].filter(Boolean).join(' ');

        return (
            <button
                ref={ref}
                className={classNames}
                disabled={isLoading || disabled}
                aria-busy={isLoading}
                aria-label={isLoading ? 'Loading' : undefined}
                {...props}
            >
                {isLoading && <span className="btn-spinner" />}
                <span className={isLoading ? 'btn-text-hidden' : ''}>{children}</span>
            </button>
        );
    }
);

Button.displayName = 'Button';
