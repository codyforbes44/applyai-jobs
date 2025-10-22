import { User } from '@supabase/supabase-js';
import { ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";

interface DashboardWelcomeProps {
  user: User | null;
}

export function DashboardWelcome({ user }: DashboardWelcomeProps) {
  return (
    <div className="space-y-4">
      <ResponsiveText
        as="h1"
        size={{ mobile: '2xl', tabletLandscape: '3xl' }}
        weight="bold"
        className="text-foreground"
      >
        Welcome back{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ''}!
      </ResponsiveText>
      <ResponsiveText
        size={{ mobile: 'lg' }}
        className="text-muted-foreground"
      >
        Here's your personalized job search overview
      </ResponsiveText>
    </div>
  );
}
