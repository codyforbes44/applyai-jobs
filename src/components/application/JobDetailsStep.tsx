import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface JobDetails {
  companyName: string;
  jobTitle: string;
  adSource: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone: string;
}

interface JobDetailsStepProps {
  initialData: JobDetails;
  onSubmit: (details: JobDetails) => void;
}

export default function JobDetailsStep({ initialData, onSubmit }: JobDetailsStepProps) {
  const [formData, setFormData] = useState<JobDetails>(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof JobDetails, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof JobDetails, string>> = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }
    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = 'Job title is required';
    }
    if (!formData.adSource.trim()) {
      newErrors.adSource = 'Please tell us where you saw the ad';
    }
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Job Information</h3>
        
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name</Label>
          <Input
            id="companyName"
            value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            placeholder="Where you'll be working"
          />
          {errors.companyName && (
            <p className="text-sm text-destructive">{errors.companyName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="jobTitle">Job Title</Label>
          <Input
            id="jobTitle"
            value={formData.jobTitle}
            onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
            placeholder="Position you're applying for"
          />
          {errors.jobTitle && (
            <p className="text-sm text-destructive">{errors.jobTitle}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="adSource">Where did you see this job?</Label>
          <Textarea
            id="adSource"
            value={formData.adSource}
            onChange={(e) => setFormData({ ...formData, adSource: e.target.value })}
            placeholder="e.g., LinkedIn, Indeed, Company website, etc."
            rows={3}
          />
          {errors.adSource && (
            <p className="text-sm text-destructive">{errors.adSource}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="referenceNumber">Reference Number (if any)</Label>
          <Input
            id="referenceNumber"
            value={formData.referenceNumber}
            onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
            placeholder="Optional - Job posting reference ID"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Contact Information</h3>
        
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            placeholder="Your complete legal name"
          />
          {errors.fullName && (
            <p className="text-sm text-destructive">{errors.fullName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="your.email@example.com"
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+1 (555) 123-4567"
          />
          {errors.phone && (
            <p className="text-sm text-destructive">{errors.phone}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full">
        Continue to Verification
      </Button>
    </form>
  );
}
