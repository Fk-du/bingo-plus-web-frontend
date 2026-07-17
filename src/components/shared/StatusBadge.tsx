import { cn } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/constants';

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return (
      <span className="inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border bg-slate-500/10 text-slate-400 border-slate-500/20">
        {status}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border',
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
