import React, { ReactNode } from 'react';
import { H1, Muted } from '../typography';

interface PageHeaderProps {
  title: string;
  description?: string;
  actionNode?: ReactNode;
}

const PageHeader = ({ title, description, actionNode }: PageHeaderProps) => {
  return (
    <div className="mb-2 mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <H1 className="text-3xl">{title}</H1>
        {description && <Muted>{description}</Muted>}
      </div>
      {actionNode}
    </div>
  );
};

export default PageHeader;
