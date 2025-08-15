import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type Profile } from '@/types/common';
import { WorkPreferencesFields } from './WorkPreferencesFields';
import { PersonalDetailsFields } from './PersonalDetailsFields';
import { PreferenceTagsFields } from './PreferenceTagsFields';
import { SocialLinksFields } from './SocialLinksFields';

interface JobMatchingSectionProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const JobMatchingSection = ({ profile, setProfile }: JobMatchingSectionProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Matching Preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <WorkPreferencesFields profile={profile} setProfile={setProfile} />
        <PersonalDetailsFields profile={profile} setProfile={setProfile} />
        <PreferenceTagsFields profile={profile} setProfile={setProfile} />
        <SocialLinksFields profile={profile} setProfile={setProfile} />
      </CardContent>
    </Card>
  );
};