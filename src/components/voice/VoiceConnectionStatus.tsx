import React from 'react';
import { Wifi, WifiOff, Radio, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'fallback';

interface VoiceConnectionStatusProps {
  status: ConnectionStatus;
  className?: string;
}

export const VoiceConnectionStatus = ({ status, className }: VoiceConnectionStatusProps) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: <Wifi className="h-4 w-4" />,
          label: 'Real-time',
          variant: 'default' as const,
          description: 'Connected via Supabase Realtime for instant updates'
        };
      case 'connecting':
        return {
          icon: <Radio className="h-4 w-4 animate-pulse" />,
          label: 'Connecting...',
          variant: 'secondary' as const,
          description: 'Establishing real-time connection'
        };
      case 'fallback':
        return {
          icon: <AlertTriangle className="h-4 w-4" />,
          label: 'Polling',
          variant: 'outline' as const,
          description: 'Using polling fallback (slower updates)'
        };
      case 'disconnected':
      default:
        return {
          icon: <WifiOff className="h-4 w-4" />,
          label: 'Disconnected',
          variant: 'destructive' as const,
          description: 'Not connected to transcript updates'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant={config.variant} 
            className={`gap-1 ${className}`}
          >
            {config.icon}
            <span className="hidden sm:inline">{config.label}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>{config.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
