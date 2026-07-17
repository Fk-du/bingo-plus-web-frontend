import { cn } from '@/lib/utils';

interface SkeletonLoaderProps {
  variant: 'card' | 'list' | 'stats' | 'chart' | 'avatar';
  count?: number;
}

function CardSkeleton() {
  return <div className="rounded-2xl bg-slate-800 h-40 animate-pulse" />;
}

function ListSkeleton() {
  return (
    <div className="rounded-xl bg-slate-800 h-16 flex items-center gap-3 p-3 animate-pulse">
      <div className="w-10 h-10 rounded-full bg-slate-700 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-slate-700 rounded w-3/4" />
        <div className="h-3 bg-slate-700 rounded w-1/2" />
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-2xl bg-slate-800 h-24 animate-pulse" />
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <div className="rounded-2xl bg-slate-800 h-48 animate-pulse" />;
}

function AvatarSkeleton() {
  return <div className="w-12 h-12 rounded-full bg-slate-800 animate-pulse" />;
}

const variantMap = {
  card: CardSkeleton,
  list: ListSkeleton,
  stats: StatsSkeleton,
  chart: ChartSkeleton,
  avatar: AvatarSkeleton,
};

export function SkeletonLoader({ variant, count = 1 }: SkeletonLoaderProps) {
  const Component = variantMap[variant];

  return (
    <div className={cn('space-y-3', variant === 'stats' && 'space-y-0')}>
      {Array.from({ length: count }).map((_, i) => (
        <Component key={i} />
      ))}
    </div>
  );
}
