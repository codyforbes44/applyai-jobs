import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { uploadDocument } from '@/utils/documentUpload';
import { logger } from '@/utils/logger';
import { Skeleton } from '@/components/ui/skeleton';

import { 
  Eye, 
  Ear, 
  Brain, 
  Palette, 
  Clock, 
  Upload, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Users
} from 'lucide-react';

interface Accommodation {
  id: string;
  accommodation_type: string;
  description: string | null;
  extended_time_minutes: number;
  verification_status: string;
  verification_document_url: string | null;
  verification_type: string | null;
  verified_at: string | null;
  is_active: boolean;
  created_at: string;
}

const accommodationTypes = [
  { value: 'colorblind', label: 'Colorblind Support', icon: Palette },
  { value: 'hearing', label: 'Hearing Assistance', icon: Ear },
  { value: 'visual', label: 'Visual Impairment', icon: Eye },
  { value: 'neurological', label: 'Neurological/Cognitive', icon: Brain },
  { value: 'other', label: 'Other Accommodation', icon: Users }
];

const verificationTypes = [
  { value: 'schedule_a', label: 'Schedule A Letter' },
  { value: 'doctor_letter', label: 'Board Certified Doctor Letter' },
  { value: 'ssd_affirmation', label: 'Social Security Disability Affirmation' }
];

export default function AccessibilityManager() {
  const { user } = useAuth();
  const [accommodations, setAccommodations] = useState<Accommodation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    accommodation_type: '',
    description: '',
    extended_time_minutes: 0,
    verification_type: '',
    verification_document: null as File | null
  });

  useEffect(() => {
    if (user) {
      fetchAccommodations();
    }
  }, [user]);

  const fetchAccommodations = async (): Promise<void> => {
    try {
      const { data, error } = await supabase
        .from('accessibility_accommodations')
        .select('*')
        .eq('user_id', user?.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }
      setAccommodations(data as Accommodation[] || []);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load accommodations';
      logger.error('Error fetching accommodations:', { error, userId: user?.id });
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    
    if (!formData.accommodation_type || !formData.verification_type) {
      toast.error('Please select an accommodation type and verification method to continue.');
      return;
    }

    try {
      setLoading(true);

      // Upload verification document to storage
      let documentUrl: string | null = null;
      if (formData.verification_document) {
        const uploadResult = await uploadDocument({
          bucket: 'accessibility-documents',
          path: `accommodations/${user?.id}`,
          file: formData.verification_document,
          maxSize: 10 * 1024 * 1024, // 10MB
          allowedTypes: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']
        });

        if (uploadResult.success) {
          documentUrl = uploadResult.url || null;
        } else {
          const errorMsg = uploadResult.error || 'File upload failed. Please try a different file or contact support.';
          toast.error(errorMsg);
          return;
        }
      }

      const { error } = await supabase
        .from('accessibility_accommodations')
        .insert({
          user_id: user?.id,
          accommodation_type: formData.accommodation_type,
          description: formData.description,
          extended_time_minutes: formData.extended_time_minutes,
          verification_type: formData.verification_type,
          verification_document_url: documentUrl,
          verification_status: 'pending'
        });

      if (error) {
        throw error;
      }

      toast.success('Accommodation request submitted successfully');
      setShowForm(false);
      setFormData({
        accommodation_type: '',
        description: '',
        extended_time_minutes: 0,
        verification_type: '',
        verification_document: null
      });
      fetchAccommodations();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit accommodation request. Please try again.';
      logger.error('Error submitting accommodation:', { error, userId: user?.id });
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'verified': 
        return 'bg-success text-success-foreground';
      case 'pending': 
        return 'bg-warning text-warning-foreground';
      case 'rejected': 
        return 'bg-destructive text-destructive-foreground';
      default: 
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string): JSX.Element => {
    switch (status) {
      case 'verified': 
        return <CheckCircle className="h-4 w-4" />;
      case 'pending': 
        return <Clock className="h-4 w-4" />;
      case 'rejected': 
        return <AlertCircle className="h-4 w-4" />;
      default: 
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (loading && accommodations.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Accessibility Accommodations</h1>
          <p className="text-muted-foreground mt-2">
            Manage your accessibility needs and accommodation requests
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="min-h-[44px]">
          {showForm ? 'Cancel' : 'Request Accommodation'}
        </Button>
      </div>

      <Tabs defaultValue="my-accommodations" className="w-full">
        <TabsList className="grid w-full grid-cols-2 min-h-[44px]">
          <TabsTrigger value="my-accommodations" className="min-h-[40px]">My Accommodations</TabsTrigger>
          <TabsTrigger value="request-new" className="min-h-[40px]">Request New</TabsTrigger>
        </TabsList>

        <TabsContent value="my-accommodations" className="space-y-6">
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertDescription>
              All accommodation requests require proper documentation for verification. 
              Once verified, accommodations will be automatically applied to your interviews and assessments.
            </AlertDescription>
          </Alert>

          {accommodations.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No accommodation requests found.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => setShowForm(true)}
                >
                  Request Your First Accommodation
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {accommodations.map((accommodation) => {
                const typeInfo = accommodationTypes.find(t => t.value === accommodation.accommodation_type);
                const Icon = typeInfo?.icon || Users;
                
                return (
                  <Card key={accommodation.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-accent rounded-lg">
                            <Icon className="h-5 w-5 text-accent-foreground" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">
                              {typeInfo?.label || accommodation.accommodation_type}
                            </h3>
                            {accommodation.description && (
                              <p className="text-muted-foreground mt-1">
                                {accommodation.description}
                              </p>
                            )}
                            {accommodation.extended_time_minutes > 0 && (
                              <p className="text-sm text-muted-foreground mt-2">
                                Extended time: {accommodation.extended_time_minutes} minutes
                              </p>
                            )}
                            {accommodation.verification_type && (
                              <p className="text-sm text-muted-foreground">
                                Verification: {verificationTypes.find(v => v.value === accommodation.verification_type)?.label}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge className={getStatusColor(accommodation.verification_status)}>
                          {getStatusIcon(accommodation.verification_status)}
                          <span className="ml-1 capitalize">{accommodation.verification_status}</span>
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="request-new" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request New Accommodation</CardTitle>
              <CardDescription>
                Submit a new accommodation request with proper documentation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="accommodation_type">Accommodation Type</Label>
                    <Select
                      value={formData.accommodation_type}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, accommodation_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select accommodation type" />
                      </SelectTrigger>
                      <SelectContent>
                        {accommodationTypes.map((type) => {
                          const Icon = type.icon;
                          return (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                {type.label}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="verification_type">Verification Type</Label>
                    <Select
                      value={formData.verification_type}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, verification_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select verification document" />
                      </SelectTrigger>
                      <SelectContent>
                        {verificationTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your specific accommodation needs..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="extended_time">Extended Time (Minutes)</Label>
                  <Input
                    id="extended_time"
                    type="number"
                    min="0"
                    max="180"
                    value={formData.extended_time_minutes}
                    onChange={(e) => setFormData(prev => ({ ...prev, extended_time_minutes: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                  />
                  <p className="text-sm text-muted-foreground">
                    Additional time needed for interviews/assessments (if applicable)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="verification_document">Verification Document</Label>
                  <Input
                    id="verification_document"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      verification_document: e.target.files?.[0] || null 
                    }))}
                  />
                  <p className="text-sm text-muted-foreground">
                    Upload your verification document (PDF, DOC, or image files)
                  </p>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Privacy Notice:</strong> Verification documents are securely stored and only accessed by authorized personnel for accommodation verification purposes.
                  </AlertDescription>
                </Alert>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? 'Submitting...' : 'Submit Accommodation Request'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}