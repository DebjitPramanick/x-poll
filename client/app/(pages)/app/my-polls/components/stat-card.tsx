import type { LucideIcon } from 'lucide-react';

import { Card, CardContent } from '@/components/ui';
import { Muted, P } from '@/components/typography';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  description: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between px-4">
        <div className="space-y-2">
          <Muted>{title}</Muted>
          <P className="text-3xl font-bold tracking-tight">{value}</P>
          <Muted>{description}</Muted>
        </div>

        <div className="bg-muted rounded-lg p-3">
          <Icon className="text-muted-foreground size-5" />
        </div>
      </CardContent>
    </Card>
  );
}
