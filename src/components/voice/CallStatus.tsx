import { cn } from '@/lib/utils';
import { Mic, MicOff, Loader2, Volume2 } from 'lucide-react';

export type CallStatusType = 'connecting' | 'speaking' | 'listening' | 'idle';

interface CallStatusProps {
  status: CallStatusType;
  showSpinner?: boolean;
  className?: string;
}

const statusConfig = {
  connecting: {
    label: 'AI Agent Connecting...',
    Icon: Loader2,
    iconClass: 'animate-spin text-primary',
    bgClass: 'bg-muted',
  },
  speaking: {
    label: 'AI Agent Speaking',
    Icon: Volume2,
    iconClass: 'text-primary animate-pulse',
    bgClass: 'bg-primary/10',
  },
  listening: {
    label: 'AI Agent Listening',
    Icon: Mic,
    iconClass: 'text-green-600',
    bgClass: 'bg-green-500/10',
  },
  idle: {
    label: 'AI Agent Connected',
    Icon: MicOff,
    iconClass: 'text-muted-foreground',
    bgClass: 'bg-muted',
  },
};

export function CallStatus({ status, showSpinner, className }: CallStatusProps) {
  const config = statusConfig[status];
  const Icon = config.Icon;

  const shouldShowSpinner =
    showSpinner ?? (status === 'connecting' || status === 'speaking' || status === 'listening');

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium',
        config.bgClass,
        className
      )}
    >
      {shouldShowSpinner && status !== 'connecting' && (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
      )}
      <Icon className={cn('w-4 h-4', config.iconClass)} />
      <span>{config.label}</span>
    </div>
  );
}
