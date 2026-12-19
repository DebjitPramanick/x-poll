'use client';

import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import { ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';
import { H4, Muted } from '../typography';

interface CollapsibleSectionProps {
  title: string;
  description: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function RootCollapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
  );
}

function CollapsibleContent({ ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />
  );
}

export function CollapsibleSection({
  title,
  description,
  open,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  const contentId = `section-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <RootCollapsible
      open={open}
      onOpenChange={onToggle}
      className="bg-card overflow-hidden rounded-xl border"
    >
      <CollapsibleTrigger className="hover:bg-background-grey bg-background flex w-full cursor-pointer items-center justify-between p-4 transition-colors">
        <div>
          <H4 className="text-left">{title}</H4>

          <Muted className="mt-1">{description}</Muted>
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`text-muted-foreground size-5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div id={contentId} className="border-t px-5 py-5 sm:px-6">
          {children}
        </div>
      </CollapsibleContent>
    </RootCollapsible>
  );
}

export {
  RootCollapsible as Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
};
