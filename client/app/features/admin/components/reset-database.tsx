import { Trash2 } from 'lucide-react';
import { H3, Muted } from '@/components/typography';
import { Button, Card, CardContent } from '@/components/ui';

interface ResetDatabaseProps {
  onReset: () => void;
  disabled?: boolean;
}

export function ResetDatabaseCard({ onReset, disabled }: ResetDatabaseProps) {
  const handleReset = () => {
    const confirmed = window.confirm(
      'Are you sure you want to reset X-Poll demo data?\n\nThis removes polls, options, votes, selections and demo users. The admin account admin@gmail.com will be preserved.',
    );

    if (confirmed) {
      onReset();
    }
  };

  return (
    <section>
      <Card>
        <CardContent className="flex items-start gap-3">
          <div className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-lg">
            <Trash2 className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <H3 className="text-base">Reset database</H3>
            <Muted className="mt-1">
              Remove local polls, options, votes, selections and demo users
              while preserving the admin account admin@gmail.com.
            </Muted>

            <Button
              type="button"
              disabled={disabled}
              onClick={handleReset}
              variant="outline"
              className="border-destructive/40 text-destructive hover:bg-destructive/10 mt-4"
            >
              <Trash2 className="size-4" />
              Reset demo data
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
