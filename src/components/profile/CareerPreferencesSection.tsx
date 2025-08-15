import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type Profile } from '@/types/common';
import { TagInput } from './TagInput';

interface CareerPreferencesSectionProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const CareerPreferencesSection = ({ profile, setProfile }: CareerPreferencesSectionProps) => {
  const handleRolePreferencesChange = (rolePreferences: string[]) => {
    setProfile({ ...profile, role_preferences: rolePreferences });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Career Preferences</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="experience_level">Experience Level</Label>
            <Select
              value={profile.experience_level}
              onValueChange={(value) => setProfile({ ...profile, experience_level: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entry">Entry Level</SelectItem>
                <SelectItem value="junior">Junior</SelectItem>
                <SelectItem value="mid">Mid Level</SelectItem>
                <SelectItem value="senior">Senior</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
                <SelectItem value="principal">Principal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="preferred_location">Preferred Location</Label>
            <Input
              id="preferred_location"
              value={profile.preferred_location || ''}
              onChange={(e) => setProfile({ ...profile, preferred_location: e.target.value })}
              placeholder="e.g., San Francisco, CA or Remote"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="desired_salary_range">Desired Salary Range</Label>
          <Input
            id="desired_salary_range"
            value={profile.desired_salary_range || ''}
            onChange={(e) => setProfile({ ...profile, desired_salary_range: e.target.value })}
            placeholder="e.g., $80k - $120k"
          />
        </div>
        <div className="space-y-2">
          <Label>Role Preferences</Label>
          <TagInput
            values={profile.role_preferences || []}
            onChange={handleRolePreferencesChange}
            placeholder="Add a preferred role"
            variant="outline"
          />
        </div>
      </CardContent>
    </Card>
  );
};