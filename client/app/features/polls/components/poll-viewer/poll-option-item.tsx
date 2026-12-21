import { Check, Circle } from 'lucide-react';
import { cn } from '@/lib/generic';
import { Badge, Button } from '@/components/ui';
import { Small } from '@/components/typography';

type PollOptionItemProps = {
  text: string;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export function PollOptionItem({
  text,
  selected,
  disabled = false,
  onClick,
}: PollOptionItemProps) {
  return (
    <Button
      variant="ghost"
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'group flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-8 text-left',
        'duration-200 ease-out',
        'focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-70',
        selected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-border bg-background hover:border-primary/50 hover:bg-muted/50',
      )}
    >
      <span
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200',
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-muted-foreground/40 group-hover:border-primary/60',
        )}
      >
        {selected ? (
          <Check className="size-3.5" strokeWidth={3} />
        ) : (
          <Circle className="size-2 fill-transparent text-transparent" />
        )}
      </span>

      <Small className="flex-1">{text}</Small>

      {selected && (
        <Badge
          variant="secondary"
          className="text-primary animate-in fade-in zoom-in-95 font-semibold duration-200"
        >
          Selected
        </Badge>
      )}
    </Button>
  );
}
