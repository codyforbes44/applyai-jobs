import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type Profile } from '@/types/common';

interface PersonalDetailsFieldsProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const PersonalDetailsFields = ({ profile, setProfile }: PersonalDetailsFieldsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Years of Experience</Label>
        <Input
          type="number"
          min={0}
          value={profile.years_experience ?? ''}
          onChange={(e) => setProfile({ ...profile, years_experience: e.target.value ? parseInt(e.target.value, 10) : null })}
          placeholder="e.g., 5"
        />
      </div>

      <div className="space-y-2">
        <Label>Education Level</Label>
        <Select
          value={profile.education_level || ''}
          onValueChange={(value) => setProfile({ ...profile, education_level: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high_school">High School</SelectItem>
            <SelectItem value="associate">Associate</SelectItem>
            <SelectItem value="bachelor">Bachelor</SelectItem>
            <SelectItem value="master">Master</SelectItem>
            <SelectItem value="doctorate">Doctorate</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Availability Date</Label>
        <Input
          type="date"
          value={profile.availability_date || ''}
          onChange={(e) => setProfile({ ...profile, availability_date: e.target.value || null })}
        />
      </div>

      <div className="space-y-2">
        <Label>Timezone</Label>
        <Input
          value={profile.timezone || ''}
          onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
          placeholder="e.g., UTC-5"
        />
      </div>

      <div className="space-y-2">
        <Label>Visa Status</Label>
        <Input
          value={profile.visa_status || ''}
          onChange={(e) => setProfile({ ...profile, visa_status: e.target.value })}
          placeholder="e.g., H-1B valid until 2027"
        />
      </div>

      <div className="space-y-2">
        <Label>Salary Range (Min/Max)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            value={profile.salary_min ?? ''}
            onChange={(e) => setProfile({ ...profile, salary_min: e.target.value ? parseInt(e.target.value, 10) : null })}
            placeholder="Min (e.g., 80000)"
          />
          <Input
            type="number"
            min={0}
            value={profile.salary_max ?? ''}
            onChange={(e) => setProfile({ ...profile, salary_max: e.target.value ? parseInt(e.target.value, 10) : null })}
            placeholder="Max (e.g., 120000)"
          />
        </div>
      </div>
    </div>
  );
};