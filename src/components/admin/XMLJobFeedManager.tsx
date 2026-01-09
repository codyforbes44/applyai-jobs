import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Plus, 
  Download, 
  Trash2, 
  Edit, 
  RefreshCw, 
  ExternalLink, 
  Info,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface XmlJobFeed {
  id: string;
  feed_name: string;
  feed_url: string;
  field_mappings: Record<string, string>;
  is_active: boolean;
  sync_frequency_hours: number;
  last_sync_at: string | null;
  last_sync_status: string | null;
  last_sync_error: string | null;
  jobs_imported: number;
  company_id: string;
}

interface CompanyProfile {
  id: string;
  company_name: string;
}

const DEFAULT_MAPPINGS = {
  title: 'title',
  company: 'company',
  description: 'description',
  location: 'location',
  job_type: 'jobType',
  requirements: 'requirements',
  benefits: 'benefits',
};

export const XMLJobFeedManager = () => {
  const [feeds, setFeeds] = useState<XmlJobFeed[]>([]);
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFeed, setEditingFeed] = useState<XmlJobFeed | null>(null);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);
  const { toast } = useToast();

  // Form state
  const [feedName, setFeedName] = useState("");
  const [feedUrl, setFeedUrl] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [syncFrequency, setSyncFrequency] = useState(24);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>(DEFAULT_MAPPINGS);

  useEffect(() => {
    loadFeeds();
    loadCompanies();
  }, []);

  const loadFeeds = async () => {
    try {
      const { data, error } = await supabase
        .from('xml_job_feeds')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeeds((data || []) as XmlJobFeed[]);
    } catch (error) {
      console.error('Error loading feeds:', error);
      toast({
        title: "Error",
        description: "Failed to load XML feeds",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadCompanies = async () => {
    try {
      const { data, error } = await supabase
        .from('company_profiles')
        .select('id, company_name')
        .order('company_name');

      if (error) throw error;
      setCompanies(data || []);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const handleOpenDialog = (feed?: XmlJobFeed) => {
    if (feed) {
      setEditingFeed(feed);
      setFeedName(feed.feed_name);
      setFeedUrl(feed.feed_url);
      setCompanyId(feed.company_id);
      setIsActive(feed.is_active);
      setSyncFrequency(feed.sync_frequency_hours);
      setFieldMappings(feed.field_mappings as Record<string, string>);
    } else {
      setEditingFeed(null);
      setFeedName("");
      setFeedUrl("");
      setCompanyId("");
      setIsActive(true);
      setSyncFrequency(24);
      setFieldMappings(DEFAULT_MAPPINGS);
    }
    setIsDialogOpen(true);
  };

  const handleSaveFeed = async () => {
    try {
      const feedData = {
        feed_name: feedName,
        feed_url: feedUrl,
        company_id: companyId,
        is_active: isActive,
        sync_frequency_hours: syncFrequency,
        field_mappings: fieldMappings,
      };

      if (editingFeed) {
        const { error } = await supabase
          .from('xml_job_feeds')
          .update(feedData)
          .eq('id', editingFeed.id);

        if (error) throw error;
        toast({ title: "Success", description: "Feed updated successfully" });
      } else {
        const { error } = await supabase
          .from('xml_job_feeds')
          .insert(feedData);

        if (error) throw error;
        toast({ title: "Success", description: "Feed created successfully" });
      }

      setIsDialogOpen(false);
      loadFeeds();
    } catch (error: any) {
      console.error('Error saving feed:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save feed",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFeed = async (feedId: string) => {
    if (!confirm('Are you sure you want to delete this feed?')) return;

    try {
      const { error } = await supabase
        .from('xml_job_feeds')
        .delete()
        .eq('id', feedId);

      if (error) throw error;
      toast({ title: "Success", description: "Feed deleted successfully" });
      loadFeeds();
    } catch (error) {
      console.error('Error deleting feed:', error);
      toast({
        title: "Error",
        description: "Failed to delete feed",
        variant: "destructive",
      });
    }
  };

  const handleSyncFeed = async (feedId: string, testMode = false) => {
    setIsSyncing(feedId);
    try {
      const { data, error } = await supabase.functions.invoke('import-xml-job-feed', {
        body: { feedId, testMode }
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: testMode ? "Test Successful" : "Sync Successful",
          description: data.message,
        });
      } else {
        toast({
          title: "Sync Failed",
          description: data.message,
          variant: "destructive",
        });
      }

      loadFeeds();
    } catch (error: any) {
      console.error('Sync error:', error);
      toast({
        title: "Sync Error",
        description: error.message || "Failed to sync feed",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(null);
    }
  };

  const updateFieldMapping = (field: string, value: string) => {
    setFieldMappings(prev => ({ ...prev, [field]: value }));
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-72" />
              </div>
              <Skeleton className="h-10 w-32" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-16 w-full rounded-lg" />
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-full max-w-md" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-16" />
                      <Skeleton className="h-9 w-9" />
                      <Skeleton className="h-9 w-9" />
                      <Skeleton className="h-9 w-9" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                XML Job Feed Manager
              </CardTitle>
              <CardDescription>
                Import job listings from external XML feeds with custom field mapping
              </CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()} className="min-h-[44px] w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Feed
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              XML feeds allow you to automatically import job listings from external sources. 
              Configure field mappings to match your XML structure to the job database fields.
            </AlertDescription>
          </Alert>

          {feeds.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No XML feeds configured yet. Click "Add Feed" to get started.
            </div>
          ) : (
            <div className="space-y-4">
              {feeds.map((feed) => (
                <Card key={feed.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{feed.feed_name}</h3>
                          <Badge variant={feed.is_active ? "default" : "secondary"}>
                            {feed.is_active ? "Active" : "Inactive"}
                          </Badge>
                          {feed.last_sync_status && (
                            <div className="flex items-center gap-1">
                              {getStatusIcon(feed.last_sync_status)}
                              <span className="text-xs text-muted-foreground">
                                {feed.last_sync_status}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <ExternalLink className="h-3 w-3" />
                            <a href={feed.feed_url} target="_blank" rel="noopener noreferrer" className="hover:underline truncate max-w-md">
                              {feed.feed_url}
                            </a>
                          </div>
                          <p>Sync: Every {feed.sync_frequency_hours} hours</p>
                          <p>Jobs imported: {feed.jobs_imported}</p>
                          {feed.last_sync_at && (
                            <p>Last sync: {new Date(feed.last_sync_at).toLocaleString()}</p>
                          )}
                          {feed.last_sync_error && (
                            <Alert variant="destructive" className="mt-2">
                              <AlertDescription className="text-xs">
                                {feed.last_sync_error}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 flex-wrap sm:flex-nowrap mt-4 sm:mt-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="min-h-[44px]"
                          onClick={() => handleSyncFeed(feed.id, true)}
                          disabled={isSyncing === feed.id}
                        >
                          Test
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="min-h-[44px] min-w-[44px]"
                          onClick={() => handleSyncFeed(feed.id, false)}
                          disabled={isSyncing === feed.id}
                        >
                          <RefreshCw className={`h-4 w-4 ${isSyncing === feed.id ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="min-h-[44px] min-w-[44px]"
                          onClick={() => handleOpenDialog(feed)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="min-h-[44px] min-w-[44px]"
                          onClick={() => handleDeleteFeed(feed.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFeed ? 'Edit' : 'Add'} XML Feed</DialogTitle>
            <DialogDescription>
              Configure the XML feed URL and field mappings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="feed-name">Feed Name</Label>
              <Input
                id="feed-name"
                value={feedName}
                onChange={(e) => setFeedName(e.target.value)}
                placeholder="e.g., LinkedIn Jobs Feed"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="feed-url">Feed URL</Label>
              <Input
                id="feed-url"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                placeholder="https://example.com/jobs.xml"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is-active">Active</Label>
              <Switch
                id="is-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sync-frequency">Sync Frequency (hours)</Label>
              <Input
                id="sync-frequency"
                type="number"
                min="1"
                max="168"
                value={syncFrequency}
                onChange={(e) => setSyncFrequency(parseInt(e.target.value))}
              />
            </div>

            <div className="space-y-3">
              <Label>Field Mappings</Label>
              <p className="text-sm text-muted-foreground">
                Map XML element paths to job fields. Use "/" for nested elements (e.g., "company/name") 
                and "@" for attributes (e.g., "@id")
              </p>
              
              {Object.entries(DEFAULT_MAPPINGS).map(([field, defaultPath]) => (
                <div key={field} className="grid grid-cols-2 gap-2">
                  <Input value={field} disabled />
                  <Input
                    value={fieldMappings[field] || ''}
                    onChange={(e) => updateFieldMapping(field, e.target.value)}
                    placeholder={defaultPath}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFeed}>
              {editingFeed ? 'Update' : 'Create'} Feed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
