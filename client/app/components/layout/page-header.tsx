'use client';

import { ReactNode } from 'react';
import { H2, Muted } from '../typography';
import { useRouter } from 'next/navigation';
import { Button } from '../ui';
import { ChevronLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actionNode?: ReactNode;
  showBack?: boolean;
}

export const PageHeader = ({
  title,
  description,
  actionNode,
  showBack = false,
}: PageHeaderProps) => {
  const router = useRouter();

  const handleGoBack = () => {
    router.back();
  };

  return (
    <header className="mb-2 mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex gap-4">
        {showBack && (
          <Button variant="outline" onClick={handleGoBack} aria-label="Go back">
            <ChevronLeft />
          </Button>
        )}
        <div className="space-y-1">
          <H2 className="text-3xl">{title}</H2>
          {description && <Muted>{description}</Muted>}
        </div>
      </div>
      {actionNode}
    </header>
  );
};
