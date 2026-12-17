'use client';

import { ChevronDown } from 'lucide-react';
import { ReactNode } from 'react';

interface CollapsibleSectionProps {
  title: string;
  description: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export default function CollapsibleSection({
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
    <section className="bg-card overflow-hidden rounded-xl border">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={onToggle}
        className="hover:bg-muted/40 flex w-full items-center justify-between gap-4 p-5 text-left transition-colors sm:p-6"
      >
        <span className="min-w-0">
          <span className="block text-base font-semibold">{title}</span>

          <span className="text-muted-foreground mt-1 block text-sm">
            {description}
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className={`text-muted-foreground size-5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div id={contentId} className="border-t px-5 py-5 sm:px-6">
          {children}
        </div>
      )}
    </section>
  );
}
