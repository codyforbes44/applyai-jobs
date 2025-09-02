import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

interface ElevenLabsVoiceProfileFillerProps {
  currentProfile: Profile;
  onDataCollected: (data: any) => void;
}

export default function ElevenLabsVoiceProfileFiller({ 
  currentProfile, 
  onDataCollected 
}: ElevenLabsVoiceProfileFillerProps) {
  const { toast } = useToast();

  const handleStartSession = () => {
    toast({
      title: "Voice Assistant Temporarily Unavailable",
      description: "Please use the form fields to update your profile. Voice assistance will be available soon.",
      variant: "default"
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-card rounded-lg border">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Voice Profile Assistant</h3>
        <p className="text-sm text-muted-foreground">
          Voice assistance is being updated - please use the form below to update your profile
        </p>
      </div>

      <Button
        onClick={handleStartSession}
        disabled={true}
        size="lg"
        variant="outline"
        className="opacity-50"
      >
        <Mic className="h-4 w-4 mr-2" />
        Voice Assistant (Coming Soon)
      </Button>
    </div>
  );
}