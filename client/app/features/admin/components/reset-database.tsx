import { Trash2 } from 'lucide-react';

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
    <section className="border-destructive/30 rounded-xl border p-5">
      <div className="flex items-start gap-3">
        <div className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-lg">
          <Trash2 className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">Reset database</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Remove local polls, options, votes, selections and demo users while
            preserving the admin account admin@gmail.com.
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={handleReset}
            className="border-destructive/40 text-destructive hover:bg-destructive/10 mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="size-4" />
            Reset demo data
          </button>
        </div>
      </div>
    </section>
  );
}
