import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface SecureInterviewSessionCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
}

export const SecureInterviewSessionCard = ({
  title,
  value,
  icon: Icon,
  description,
}: SecureInterviewSessionCardProps) => {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
