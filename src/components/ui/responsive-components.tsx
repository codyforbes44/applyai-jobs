
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ResponsiveCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function ResponsiveCard({ children, className, hover = false }: ResponsiveCardProps) {
  return (
    <Card className={cn(
      hover && "hover:shadow-md transition-all duration-200",
      className
    )}>
      <CardContent className="p-4">
        {children}
      </CardContent>
    </Card>
  );
}
