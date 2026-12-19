import { cn } from 'cn';
import { LoaderCircle } from 'lucide-react';
import { Small } from '@/components/typography';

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
        <Small
          className={cn(
            'text-muted-foreground font-normal leading-normal',
            labelClassName,
          )}
        >
          {label}
        </Small>
      )}
    </div>
  );
};

export { Spinner };
