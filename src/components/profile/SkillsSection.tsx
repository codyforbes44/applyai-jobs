import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type Profile } from '@/types/common';
import { TagInput } from './TagInput';

interface SkillsSectionProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const SkillsSection = ({ profile, setProfile }: SkillsSectionProps) => {
  const handleSkillsChange = (skills: string[]) => {
    setProfile({ ...profile, skills });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills</CardTitle>
      </CardHeader>
      <CardContent>
        <TagInput
          values={profile.skills || []}
          onChange={handleSkillsChange}
          placeholder="Add a skill"
          variant="secondary"
        />
      </CardContent>
    </Card>
  );
};