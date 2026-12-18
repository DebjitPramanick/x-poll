import { cn } from 'cn';
import { LoaderCircle } from 'lucide-react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  labelClassName?: string;
}

const sizeClasses = {
  sm: 'size-4',
  md: 'size-10',
  lg: 'size-16',
};

function ShadcnSpinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <LoaderCircle
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  );
}

const Spinner = ({
  size = 'md',
  label,
  className,
  labelClassName,
}: SpinnerProps) => {
  return (
    <div
      role="status"
      aria-label={label || 'Loading'}
      className={cn('flex items-center gap-2', className)}
    >
      <ShadcnSpinner aria-hidden="true" className={sizeClasses[size]} />

      {label && (
        <span className={cn('text-muted-foreground text-sm', labelClassName)}>
          {label}
        </span>
      )}
    </div>
  );
};

export { Spinner };
