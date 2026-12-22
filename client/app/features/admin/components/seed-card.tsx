import type { ReactNode } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type SeedCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function SeedCard({ title, description, children }: SeedCardProps) {
  return (
    <Card className="gap-0 overflow-hidden">
      <CardHeader className="bg-muted/20 border-b px-5 py-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 p-5">{children}</CardContent>
    </Card>
  );
}
