import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { type Profile } from '@/types/common';

interface WorkPreferencesFieldsProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const WorkPreferencesFields = ({ profile, setProfile }: WorkPreferencesFieldsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Work Preference</Label>
        <Select
          value={profile.work_preference || ''}
          onValueChange={(value) => setProfile({ ...profile, work_preference: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select preference" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="onsite">On-site</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Work Authorization</Label>
        <Select
          value={profile.work_authorization || ''}
          onValueChange={(value) => setProfile({ ...profile, work_authorization: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="citizen">Citizen</SelectItem>
            <SelectItem value="permanent_resident">Permanent Resident</SelectItem>
            <SelectItem value="visa_h1b">H-1B</SelectItem>
            <SelectItem value="visa_f1_opt">F1/OPT</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Preferred Company Size</Label>
        <Select
          value={profile.preferred_company_size || ''}
          onValueChange={(value) => setProfile({ ...profile, preferred_company_size: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="startup">Startup (1-50)</SelectItem>
            <SelectItem value="small">Small (51-200)</SelectItem>
            <SelectItem value="mid">Mid (201-1000)</SelectItem>
            <SelectItem value="enterprise">Enterprise (1000+)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Travel Willingness (%)</Label>
        <div className="pt-2">
          <Slider
            value={[profile.travel_willingness_percent || 0]}
            max={100}
            step={5}
            onValueChange={(vals) => setProfile({ ...profile, travel_willingness_percent: vals[0] })}
          />
          <p className="text-sm text-muted-foreground mt-1">{profile.travel_willingness_percent || 0}%</p>
        </div>
      </div>

      <div className="flex items-center justify-between space-y-0">
        <div className="space-y-1">
          <Label>Willing to Relocate</Label>
          <p className="text-sm text-muted-foreground">Open to relocating for the right role</p>
        </div>
        <Switch
          checked={!!profile.willing_to_relocate}
          onCheckedChange={(checked) => setProfile({ ...profile, willing_to_relocate: checked })}
        />
      </div>

      <div className="flex items-center justify-between space-y-0">
        <div className="space-y-1">
          <Label>Open to Sponsorship</Label>
          <p className="text-sm text-muted-foreground">Employer sponsorship if required</p>
        </div>
        <Switch
          checked={!!profile.open_to_sponsorship}
          onCheckedChange={(checked) => setProfile({ ...profile, open_to_sponsorship: checked })}
        />
      </div>
    </div>
  );
};