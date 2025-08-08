import React from 'react';
import ElevenLabsVoiceProfileFiller from './ElevenLabsVoiceProfileFiller';
import OpenAIVoiceProfileFiller from './OpenAIVoiceProfileFiller';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

interface RealtimeVoiceProfileFillerProps {
  currentProfile: Profile;
  onDataCollected: (data: any) => void;
}

export default function RealtimeVoiceProfileFiller({ 
  currentProfile, 
  onDataCollected 
}: RealtimeVoiceProfileFillerProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <Tabs defaultValue="openai" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="openai">OpenAI Voice (Recommended)</TabsTrigger>
          <TabsTrigger value="elevenlabs">ElevenLabs Voice</TabsTrigger>
        </TabsList>
        
        <TabsContent value="openai" className="mt-6">
          <OpenAIVoiceProfileFiller
            currentProfile={currentProfile}
            onDataCollected={onDataCollected}
          />
        </TabsContent>
        
        <TabsContent value="elevenlabs" className="mt-6">
          <ElevenLabsVoiceProfileFiller
            currentProfile={currentProfile}
            onDataCollected={onDataCollected}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}