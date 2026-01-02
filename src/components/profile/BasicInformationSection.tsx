import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type Profile } from '@/types/common';
import { ResponsiveInput, ResponsiveTextarea, ResponsiveFormGroup } from '@/components/ui/responsive-input';

interface BasicInformationSectionProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const BasicInformationSection = ({ profile, setProfile }: BasicInformationSectionProps) => {
  return (
    <Card>
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-lg sm:text-xl">Basic Information</CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
        <ResponsiveFormGroup columns={{ mobile: 1, tablet: 2 }}>
          <ResponsiveInput
            label="Full Name"
            id="full_name"
            value={profile.full_name || ''}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
            placeholder="Enter your full name"
          />
          <ResponsiveInput
            label="Email"
            id="email"
            value={profile.email || ''}
            disabled
            className="bg-muted"
          />
        </ResponsiveFormGroup>
        
        <ResponsiveTextarea
          label="Bio"
          id="bio"
          value={profile.bio || ''}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          placeholder="Tell us about yourself..."
          rows={4}
        />
      </CardContent>
    </Card>
  );
};
