import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import ElevenLabsVoiceProfileFiller from "@/components/ElevenLabsVoiceProfileFiller";
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { User, Save, Plus, X } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { SEO } from '@/components/SEO';

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  skills: string[] | null;
  experience_level: string;
  preferred_location: string | null;
  desired_salary_range: string | null;
  role_preferences: string[] | null;
  // Job-matching fields
  work_preference: string | null;
  willing_to_relocate: boolean | null;
  open_to_sponsorship: boolean | null;
  work_authorization: string | null;
  visa_status: string | null;
  years_experience: number | null;
  education_level: string | null;
  availability_date: string | null; // ISO date
  salary_min: number | null;
  salary_max: number | null;
  travel_willingness_percent: number | null;
  preferred_company_size: string | null;
  timezone: string | null;
  preferred_locations: string[] | null;
  job_types: string[] | null;
  languages: string[] | null;
  industries: string[] | null;
  certifications: string[] | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
}

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
const [newSkill, setNewSkill] = useState('');
const [newRole, setNewRole] = useState('');
const [newLocation, setNewLocation] = useState('');
const [newJobType, setNewJobType] = useState('');
const [newIndustry, setNewIndustry] = useState('');
const [newLanguage, setNewLanguage] = useState('');
const [newCertification, setNewCertification] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      loadProfile();
    }
  }, [user, authLoading, navigate]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

if (data) {
  setProfile({
    ...data,
    skills: data.skills || [],
    role_preferences: data.role_preferences || [],
    preferred_locations: data.preferred_locations || [],
    job_types: data.job_types || [],
    languages: data.languages || [],
    industries: data.industries || [],
    certifications: data.certifications || []
  });
} else {
        // Create new profile
const newProfile = {
  user_id: user.id,
  full_name: user.user_metadata?.full_name || '',
  email: user.email || '',
  bio: null,
  skills: [],
  experience_level: 'entry',
  preferred_location: null,
  desired_salary_range: null,
  role_preferences: [],
  work_preference: null,
  willing_to_relocate: false,
  open_to_sponsorship: false,
  work_authorization: null,
  visa_status: null,
  years_experience: null,
  education_level: null,
  availability_date: null,
  salary_min: null,
  salary_max: null,
  travel_willingness_percent: null,
  preferred_company_size: null,
  timezone: null,
  preferred_locations: [],
  job_types: [],
  languages: [],
  industries: [],
  certifications: [],
  linkedin_url: null,
  github_url: null,
  portfolio_url: null,
};

        const { data: createdProfile, error: createError } = await supabase
          .from('profiles')
          .insert([newProfile])
          .select()
          .single();

        if (createError) throw createError;
        setProfile(createdProfile);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceDataCollected = (voiceData: any) => {
    if (!profile) return;
    
    // Update profile state with voice-collected data
    const updatedProfile = { ...profile };
    
    // Update all provided fields
    Object.keys(voiceData).forEach(key => {
      if (voiceData[key] !== undefined && voiceData[key] !== null) {
        if (Array.isArray(voiceData[key])) {
          // For arrays, merge with existing data
           const existing = (updatedProfile[key as keyof typeof updatedProfile] as string[]) || [];
           const newItems = voiceData[key].filter((item: string) => !existing.includes(item));
           (updatedProfile as any)[key] = [...existing, ...newItems];
        } else {
          (updatedProfile as any)[key] = voiceData[key];
        }
      }
    });
    
    setProfile(updatedProfile);
    
    // Auto-save the updated profile
    saveProfile(updatedProfile);
  };

  const saveProfile = async (profileToSave?: Profile) => {
    const targetProfile = profileToSave || profile;
    if (!targetProfile || !user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: targetProfile.full_name,
          bio: targetProfile.bio,
          skills: targetProfile.skills,
          experience_level: targetProfile.experience_level,
          preferred_location: targetProfile.preferred_location,
          desired_salary_range: targetProfile.desired_salary_range,
          role_preferences: targetProfile.role_preferences,
          work_preference: targetProfile.work_preference,
          willing_to_relocate: targetProfile.willing_to_relocate,
          open_to_sponsorship: targetProfile.open_to_sponsorship,
          work_authorization: targetProfile.work_authorization,
          visa_status: targetProfile.visa_status,
          years_experience: targetProfile.years_experience,
          education_level: targetProfile.education_level,
          availability_date: targetProfile.availability_date,
          salary_min: targetProfile.salary_min,
          salary_max: targetProfile.salary_max,
          travel_willingness_percent: targetProfile.travel_willingness_percent,
          preferred_company_size: targetProfile.preferred_company_size,
          timezone: targetProfile.timezone,
          preferred_locations: targetProfile.preferred_locations,
          job_types: targetProfile.job_types,
          languages: targetProfile.languages,
          industries: targetProfile.industries,
          certifications: targetProfile.certifications,
          linkedin_url: targetProfile.linkedin_url,
          github_url: targetProfile.github_url,
          portfolio_url: targetProfile.portfolio_url,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim() || !profile) return;
    
    const trimmedSkill = newSkill.trim();
    const currentSkills = profile.skills || [];
    if (!currentSkills.includes(trimmedSkill)) {
      setProfile({
        ...profile,
        skills: [...currentSkills, trimmedSkill]
      });
    }
    setNewSkill('');
  };

  const removeSkill = (skillToRemove: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      skills: (profile.skills || []).filter(skill => skill !== skillToRemove)
    });
  };

  const addRole = () => {
    if (!newRole.trim() || !profile) return;
    
    const trimmedRole = newRole.trim();
    const currentRoles = profile.role_preferences || [];
    if (!currentRoles.includes(trimmedRole)) {
      setProfile({
        ...profile,
        role_preferences: [...currentRoles, trimmedRole]
      });
    }
    setNewRole('');
  };

  const removeRole = (roleToRemove: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      role_preferences: (profile.role_preferences || []).filter(role => role !== roleToRemove)
    });
  };

  // Preference tag helpers
  const addPreferredLocation = () => {
    if (!newLocation.trim() || !profile) return;
    const value = newLocation.trim();
    const current = profile.preferred_locations || [];
    if (!current.includes(value)) {
      setProfile({ ...profile, preferred_locations: [...current, value] });
    }
    setNewLocation('');
  };

  const removePreferredLocation = (value: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      preferred_locations: (profile.preferred_locations || []).filter((v) => v !== value),
    });
  };

  const addJobType = () => {
    if (!newJobType.trim() || !profile) return;
    const value = newJobType.trim();
    const current = profile.job_types || [];
    if (!current.includes(value)) {
      setProfile({ ...profile, job_types: [...current, value] });
    }
    setNewJobType('');
  };

  const removeJobType = (value: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      job_types: (profile.job_types || []).filter((v) => v !== value),
    });
  };

  const addIndustry = () => {
    if (!newIndustry.trim() || !profile) return;
    const value = newIndustry.trim();
    const current = profile.industries || [];
    if (!current.includes(value)) {
      setProfile({ ...profile, industries: [...current, value] });
    }
    setNewIndustry('');
  };

  const removeIndustry = (value: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      industries: (profile.industries || []).filter((v) => v !== value),
    });
  };

  const addLanguage = () => {
    if (!newLanguage.trim() || !profile) return;
    const value = newLanguage.trim();
    const current = profile.languages || [];
    if (!current.includes(value)) {
      setProfile({ ...profile, languages: [...current, value] });
    }
    setNewLanguage('');
  };

  const removeLanguage = (value: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      languages: (profile.languages || []).filter((v) => v !== value),
    });
  };

  const addCertification = () => {
    if (!newCertification.trim() || !profile) return;
    const value = newCertification.trim();
    const current = profile.certifications || [];
    if (!current.includes(value)) {
      setProfile({ ...profile, certifications: [...current, value] });
    }
    setNewCertification('');
  };

  const removeCertification = (value: string) => {
    if (!profile) return;
    setProfile({
      ...profile,
      certifications: (profile.certifications || []).filter((v) => v !== value),
    });
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="text-center py-8">
              <p>Failed to load profile. Please try again.</p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO title="Profile & Job Matching Preferences" description="Update your profile and job matching preferences to improve job match quality." canonical="/profile" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            onDataCollected={handleVoiceDataCollected}
            currentProfile={profile}
          />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input
                    id="full_name"
                    value={profile.full_name || ''}
                    onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={profile.email || ''}
                    disabled
                    className="bg-muted"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={profile.bio || ''}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill"
                  onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                />
                <Button onClick={addSkill} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(profile.skills || []).map((skill, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {skill}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent"
                      onClick={() => removeSkill(skill)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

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
                <div className="flex gap-2">
                  <Input
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Add a preferred role"
                    onKeyPress={(e) => e.key === 'Enter' && addRole()}
                  />
                  <Button onClick={addRole} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.role_preferences || []).map((role, index) => (
                    <Badge key={index} variant="outline" className="flex items-center gap-1">
                      {role}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 hover:bg-transparent"
                        onClick={() => removeRole(role)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Job Matching Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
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

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Preferred Locations</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Add location"
                      onKeyPress={(e) => e.key === 'Enter' && addPreferredLocation()}
                    />
                    <Button onClick={addPreferredLocation} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(profile.preferred_locations || []).map((loc, idx) => (
                      <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                        {loc}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => removePreferredLocation(loc)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Job Types</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newJobType}
                      onChange={(e) => setNewJobType(e.target.value)}
                      placeholder="e.g., full-time, contract"
                      onKeyPress={(e) => e.key === 'Enter' && addJobType()}
                    />
                    <Button onClick={addJobType} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(profile.job_types || []).map((jt, idx) => (
                      <Badge key={idx} variant="outline" className="flex items-center gap-1">
                        {jt}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => removeJobType(jt)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Languages</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value)}
                      placeholder="Add language"
                      onKeyPress={(e) => e.key === 'Enter' && addLanguage()}
                    />
                    <Button onClick={addLanguage} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(profile.languages || []).map((lang, idx) => (
                      <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                        {lang}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => removeLanguage(lang)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Industries of Interest</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newIndustry}
                      onChange={(e) => setNewIndustry(e.target.value)}
                      placeholder="Add industry"
                      onKeyPress={(e) => e.key === 'Enter' && addIndustry()}
                    />
                    <Button onClick={addIndustry} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(profile.industries || []).map((ind, idx) => (
                      <Badge key={idx} variant="outline" className="flex items-center gap-1">
                        {ind}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => removeIndustry(ind)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Certifications</Label>
                  <div className="flex gap-2">
                    <Input
                      value={newCertification}
                      onChange={(e) => setNewCertification(e.target.value)}
                      placeholder="Add certification"
                      onKeyPress={(e) => e.key === 'Enter' && addCertification()}
                    />
                    <Button onClick={addCertification} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(profile.certifications || []).map((cert, idx) => (
                      <Badge key={idx} variant="secondary" className="flex items-center gap-1">
                        {cert}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-0 hover:bg-transparent"
                          onClick={() => removeCertification(cert)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button 
              onClick={() => saveProfile()} 
              disabled={saving} 
              size="lg"
              className="bg-gradient-to-r from-primary to-primary-glow text-white"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}