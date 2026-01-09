import { User } from 'lucide-react';
import { type Profile } from '@/types/common';
import { ProfileHeader } from './ProfileHeader';
import { BasicInformationSection } from './BasicInformationSection';
import { SkillsSection } from './SkillsSection';
import { CareerPreferencesSection } from './CareerPreferencesSection';
import { JobMatchingSection } from './JobMatchingSection';
import { SaveButton } from './SaveButton';
import { ResponsiveContainer } from '@/components/ui/responsive';

interface ProfilePageProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
  onVoiceDataCollected: (data: any) => void;
  onSaveProfile: () => void;
  saving: boolean;
}

export const ProfilePage = ({
  profile,
  setProfile,
  onVoiceDataCollected,
  onSaveProfile,
  saving
}: ProfilePageProps) => {
  return (
    <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
      <ProfileHeader profile={profile} onVoiceDataCollected={onVoiceDataCollected} />
      
      <div className="space-y-6">
        <BasicInformationSection profile={profile} setProfile={setProfile} />
        <SkillsSection profile={profile} setProfile={setProfile} />
        <CareerPreferencesSection profile={profile} setProfile={setProfile} />
        <JobMatchingSection profile={profile} setProfile={setProfile} />
        <SaveButton onSave={onSaveProfile} saving={saving} />
      </div>
    </ResponsiveContainer>
  );
};