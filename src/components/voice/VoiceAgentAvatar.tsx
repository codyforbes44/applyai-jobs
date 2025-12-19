import { cn } from '@/lib/utils';
import { Mic, MicOff, Loader2 } from 'lucide-react';

export type VoiceAgentStatus = 'connecting' | 'idle' | 'listening' | 'speaking';

interface VoiceAgentAvatarProps {
  status: VoiceAgentStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: {
    container: 'w-16 h-16',
    icon: 'w-6 h-6',
    title: 'text-sm',
    description: 'text-xs',
  },
  md: {
    container: 'w-24 h-24',
    icon: 'w-10 h-10',
    title: 'text-base',
    description: 'text-xs',
  },
  lg: {
    container: 'w-32 h-32',
    icon: 'w-12 h-12',
    title: 'text-xl',
    description: 'text-sm',
  },
};

const statusConfig = {
  connecting: {
    title: 'Connecting...',
    description: 'Setting up voice connection',
    bgClass: 'bg-muted',
    iconClass: 'text-primary animate-spin',
    Icon: Loader2,
  },
  idle: {
    title: 'Voice Agent',
    description: 'Tap the button to start',
    bgClass: 'bg-muted',
    iconClass: 'text-muted-foreground',
    Icon: MicOff,
  },
  listening: {
    title: 'Listening...',
    description: "Speak naturally, I'm here to help",
    bgClass: 'bg-primary/20',
    iconClass: 'text-primary',
    Icon: Mic,
  },
  speaking: {
    title: 'AI is speaking...',
    description: 'The AI assistant is responding',
    bgClass: 'bg-primary animate-pulse scale-110',
    iconClass: 'text-primary-foreground',
    Icon: Mic,
  },
};

export function VoiceAgentAvatar({
  status,
  size = 'md',
  showLabel = true,
  className,
}: VoiceAgentAvatarProps) {
  const sizes = sizeClasses[size];
  const config = statusConfig[status];
  const Icon = config.Icon;

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      {/* Animated Orb */}
      <div className="relative">
        <div
          className={cn(
            sizes.container,
            'rounded-full flex items-center justify-center transition-all duration-300',
            config.bgClass
          )}
        >
          <Icon className={cn(sizes.icon, config.iconClass)} />
        </div>

        {/* Speaking animation rings */}
        {status === 'speaking' && (
          <>
            <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
            <div
              className="absolute inset-0 rounded-full bg-primary/20 animate-pulse"
              style={{ animationDelay: '150ms' }}
            />
          </>
        )}

        {/* Listening subtle pulse */}
        {status === 'listening' && (
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-pulse" />
        )}
      </div>

      {/* Status Text */}
      {showLabel && (
        <div className="text-center">
          <h3 className={cn(sizes.title, 'font-semibold mb-1')}>
            {config.title}
          </h3>
          <p className={cn(sizes.description, 'text-muted-foreground')}>
            {config.description}
          </p>
        </div>
      )}
    </div>
  );
}
