import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { CheckCircle, XCircle, AlertCircle, Info } from "lucide-react";

interface AuditLogEntry {
  id: string;
  session_id: string;
  event_type: string;
  event_details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

interface AuditLogViewerProps {
  logs: AuditLogEntry[];
}

const getEventIcon = (eventType: string) => {
  if (eventType.includes("completed") || eventType.includes("verified")) {
    return <CheckCircle className="h-5 w-5 text-green-500" />;
  }
  if (eventType.includes("failed") || eventType.includes("cancelled")) {
    return <XCircle className="h-5 w-5 text-destructive" />;
  }
  if (eventType.includes("expired")) {
    return <AlertCircle className="h-5 w-5 text-yellow-500" />;
  }
  return <Info className="h-5 w-5 text-blue-500" />;
};

const getEventBadgeVariant = (eventType: string): "default" | "secondary" | "destructive" | "outline" => {
  if (eventType.includes("completed") || eventType.includes("verified")) {
    return "default";
  }
  if (eventType.includes("failed") || eventType.includes("cancelled")) {
    return "destructive";
  }
  return "secondary";
};

export const AuditLogViewer = ({ logs }: AuditLogViewerProps) => {
  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No audit logs available for this session
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px] pr-4">
      <div className="relative space-y-4">
        {/* Timeline line */}
        <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-border" />

        {logs.map((log, index) => (
          <div key={log.id} className="relative flex gap-4">
            {/* Timeline dot */}
            <div className="relative z-10 flex-shrink-0">
              {getEventIcon(log.event_type)}
            </div>

            {/* Event content */}
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={getEventBadgeVariant(log.event_type)}>
                  {log.event_type.replace(/_/g, " ").toUpperCase()}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(log.created_at), "MMM d, yyyy HH:mm:ss")}
                </span>
              </div>

              {/* Event details */}
              {log.event_details && (
                <div className="mt-2 p-3 rounded-lg bg-muted/50 text-sm">
                  <pre className="whitespace-pre-wrap font-mono text-xs">
                    {JSON.stringify(log.event_details, null, 2)}
                  </pre>
                </div>
              )}

              {/* IP and User Agent */}
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                {log.ip_address && (
                  <div>IP: {log.ip_address}</div>
                )}
                {log.user_agent && (
                  <div className="truncate max-w-md">UA: {log.user_agent}</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
