import React, { ReactNode } from 'react';
import { H2, Muted } from '../typography';

interface PageHeaderProps {
  title: string;
  description?: string;
  actionNode?: ReactNode;
}

export const PageHeader = ({
  title,
  description,
  actionNode,
}: PageHeaderProps) => {
  return (
    <header className="mb-2 mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <H2 className="text-3xl">{title}</H2>
        {description && <Muted>{description}</Muted>}
      </div>
      {actionNode}
    </header>
  );
};
