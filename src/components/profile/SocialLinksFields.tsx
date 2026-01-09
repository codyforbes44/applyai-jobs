import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type Profile } from '@/types/common';

interface SocialLinksFieldsProps {
  profile: Profile;
  setProfile: (profile: Profile) => void;
}

export const SocialLinksFields = ({ profile, setProfile }: SocialLinksFieldsProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="space-y-2">
        <Label>LinkedIn URL</Label>
        <Input
          value={profile.linkedin_url || ''}
          onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
          placeholder="https://linkedin.com/in/username"
        />
      </div>
      <div className="space-y-2">
        <Label>GitHub URL</Label>
        <Input
          value={profile.github_url || ''}
          onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
          placeholder="https://github.com/username"
        />
      </div>
      <div className="space-y-2">
        <Label>Portfolio URL</Label>
        <Input
          value={profile.portfolio_url || ''}
          onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
          placeholder="https://your-portfolio.com"
        />
      </div>
    </div>
  );
};