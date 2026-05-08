import * as React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary' | 'danger';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-primary hover:bg-primary-dark text-black shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]': variant === 'default',
            'border border-primary/30 bg-transparent hover:bg-primary/10 text-primary-light': variant === 'outline',
            'hover:bg-white/5 text-muted hover:text-white': variant === 'ghost',
            'bg-surface text-text hover:bg-surface-hover border border-border-subtle': variant === 'secondary',
            'bg-red-900/40 text-red-400 hover:bg-red-900/60 border border-red-900/50': variant === 'danger',
            'px-4 py-2': size === 'default',
            'px-3 py-1.5 text-xs': size === 'sm',
            'px-8 py-3 text-base': size === 'lg',
            'p-2': size === 'icon',
          },
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button };
