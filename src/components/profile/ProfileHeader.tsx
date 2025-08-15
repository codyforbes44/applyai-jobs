import { User } from 'lucide-react';
import { type Profile } from '@/types/common';
import ElevenLabsVoiceProfileFiller from '@/components/ElevenLabsVoiceProfileFiller';

interface ProfileHeaderProps {
  profile: Profile;
  onVoiceDataCollected: (data: any) => void;
}

export const ProfileHeader = ({ profile, onVoiceDataCollected }: ProfileHeaderProps) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <User className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile & Job Matching Preferences</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>
      </div>
      <ElevenLabsVoiceProfileFiller 
        onDataCollected={onVoiceDataCollected}
        currentProfile={profile}
      />
    </div>
  );
};