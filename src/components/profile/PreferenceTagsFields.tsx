import { Label } from '@/components/ui/label';
import { type Profile } from '@/types/common';
import { TagInput } from './TagInput';

interface PreferenceTagsFieldsProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const PreferenceTagsFields = ({ profile, setProfile }: PreferenceTagsFieldsProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Preferred Locations</Label>
        <TagInput
          values={profile.preferred_locations || []}
          onChange={(values) => setProfile({ ...profile, preferred_locations: values })}
          placeholder="Add location"
          variant="secondary"
        />
      </div>

      <div className="space-y-2">
        <Label>Job Types</Label>
        <TagInput
          values={profile.job_types || []}
          onChange={(values) => setProfile({ ...profile, job_types: values })}
          placeholder="e.g., full-time, contract"
          variant="outline"
        />
      </div>

      <div className="space-y-2">
        <Label>Languages</Label>
        <TagInput
          values={profile.languages || []}
          onChange={(values) => setProfile({ ...profile, languages: values })}
          placeholder="Add language"
          variant="secondary"
        />
      </div>

      <div className="space-y-2">
        <Label>Industries of Interest</Label>
        <TagInput
          values={profile.industries || []}
          onChange={(values) => setProfile({ ...profile, industries: values })}
          placeholder="Add industry"
          variant="outline"
        />
      </div>

      <div className="space-y-2">
        <Label>Certifications</Label>
        <TagInput
          values={profile.certifications || []}
          onChange={(values) => setProfile({ ...profile, certifications: values })}
          placeholder="Add certification"
          variant="secondary"
        />
      </div>
    </div>
  );
};