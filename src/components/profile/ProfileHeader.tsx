import { User } from 'lucide-react';
import { type Profile } from '@/types/common';
import { ResponsiveStack, ResponsiveText } from '@/components/ui/responsive';

interface ProfileHeaderProps {
  profile: Profile;
  onVoiceDataCollected: (data: any) => void;
}

export const ProfileHeader = ({ profile, onVoiceDataCollected }: ProfileHeaderProps) => {
  return (
    <ResponsiveStack
      direction={{ mobile: 'col', tabletPortrait: 'row' }}
      gap="md"
      align="start"
      justify="between"
      className="mb-6 sm:mb-8"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg shrink-0">
          <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
        </div>
        <div>
          <ResponsiveText
            as="h1"
            size={{ mobile: 'xl', tabletPortrait: '2xl', desktop: '3xl' }}
            weight="bold"
            className="text-foreground"
          >
            Profile & Job Matching Preferences
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'sm', tabletPortrait: 'base' }}
            className="text-muted-foreground"
          >
            Manage your account and preferences
          </ResponsiveText>
        </div>
      </div>
    </ResponsiveStack>
  );
};
