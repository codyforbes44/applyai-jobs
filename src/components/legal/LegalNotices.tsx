/**
 * WEEK 4: Legal Notices Component
 * Important legal information and disclosures
 */

import { AlertTriangle, Shield, FileText } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const LegalNotices = () => {
  return (
    <div className="space-y-4 max-w-4xl mx-auto p-6">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertTitle>Data Protection & Privacy</AlertTitle>
        <AlertDescription>
          Your data is protected under GDPR, CCPA, and other applicable privacy laws. 
          We never sell your personal information to third parties.
        </AlertDescription>
      </Alert>

      <Alert>
        <FileText className="h-4 w-4" />
        <AlertTitle>AI-Powered Services Disclosure</AlertTitle>
        <AlertDescription>
          This platform uses artificial intelligence (AI) for interview assessments, 
          job matching, and career recommendations. AI decisions are used to assist, 
          not replace, human judgment. You have the right to request human review of 
          any AI-generated assessment.
        </AlertDescription>
      </Alert>

      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Important Legal Notice</AlertTitle>
        <AlertDescription className="space-y-2">
          <p>
            <strong>Before using this service in production, you must:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Have all legal documents reviewed by a qualified attorney</li>
            <li>Update all placeholder contact information with real business details</li>
            <li>Add your physical business address as required by law</li>
            <li>Establish Data Processing Agreements (DPAs) with all third-party services</li>
            <li>Verify compliance with employment laws in your jurisdiction</li>
            <li>Implement proper data retention and deletion policies</li>
            <li>Set up incident response procedures for data breaches</li>
          </ul>
        </AlertDescription>
      </Alert>
    </div>
  );
};

export const AIDisclosureBadge = () => {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
      <Shield className="h-4 w-4" />
      <span>AI-Assisted Service</span>
    </div>
  );
};

export const DataProcessingNotice = () => {
  return (
    <div className="text-sm text-muted-foreground p-4 bg-muted rounded-lg">
      <p className="font-medium mb-2">Data Processing Information</p>
      <p>
        We process your personal data in accordance with our Privacy Policy. 
        Your data may be processed by the following third-party services:
      </p>
      <ul className="list-disc list-inside mt-2 space-y-1">
        <li>OpenAI (Interview AI, Career Chat) - DPA Required</li>
        <li>Anthropic (Advanced AI Features) - DPA Required</li>
        <li>ElevenLabs (Voice Interviews) - DPA Required</li>
        <li>Supabase (Data Storage & Authentication) - DPA in Place</li>
      </ul>
      <p className="mt-2">
        For more information about how these services process your data, 
        please refer to their respective privacy policies.
      </p>
    </div>
  );
};
