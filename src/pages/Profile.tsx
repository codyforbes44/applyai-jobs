import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { ProfilePage } from '@/components/profile/ProfilePage';

export interface Profile {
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
  availability_date: string | null;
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
        const newProfile = createDefaultProfile(user);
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

  const createDefaultProfile = (user: any): Omit<Profile, 'id'> => ({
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
  });

  const handleVoiceDataCollected = (voiceData: any) => {
    if (!profile) return;
    
    const updatedProfile = { ...profile };
    
    Object.keys(voiceData).forEach(key => {
      if (voiceData[key] !== undefined && voiceData[key] !== null) {
        if (Array.isArray(voiceData[key])) {
          const existing = (updatedProfile[key as keyof typeof updatedProfile] as string[]) || [];
          const newItems = voiceData[key].filter((item: string) => !existing.includes(item));
          (updatedProfile as any)[key] = [...existing, ...newItems];
        } else {
          (updatedProfile as any)[key] = voiceData[key];
        }
      }
    });
    
    setProfile(updatedProfile);
    saveProfile(updatedProfile);
  };

  const saveProfile = async (profileToSave?: Profile) => {
    const targetProfile = profileToSave || profile;
    if (!targetProfile || !user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update(prepareProfileForUpdate(targetProfile))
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

  const prepareProfileForUpdate = (profile: Profile) => {
    const { id, user_id, ...updateData } = profile;
    return updateData;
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
          <div className="text-center py-8">
            <p>Failed to load profile. Please try again.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="Profile & Job Matching Preferences" 
        description="Update your profile and job matching preferences to improve job match quality." 
        canonical="/profile" 
      />
      <ProfilePage
        profile={profile}
        setProfile={setProfile}
        onVoiceDataCollected={handleVoiceDataCollected}
        onSaveProfile={() => saveProfile()}
        saving={saving}
      />
    </Layout>
  );
}