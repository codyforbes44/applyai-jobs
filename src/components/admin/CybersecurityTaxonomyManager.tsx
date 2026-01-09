import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useUserRoles } from '@/hooks/useUserRoles';
import { toast } from 'sonner';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Shield, 
  Search, 
  Target, 
  Building, 
  Users,
  Save,
  X
} from 'lucide-react';

interface TaxonomyPosition {
  id: string;
  position_title: string;
  category: string;
  core_duties: string[];
  primary_skills: string[];
  secondary_skills: string[];
  soft_skills: string[];
  experience_level: string;
  certifications: string[];
  tools_technologies: string[];
  created_at: string;
  updated_at: string;
}

const categories = [
  { value: 'analyst', label: 'Security Analyst', icon: Search },
  { value: 'engineer', label: 'Security Engineer', icon: Shield },
  { value: 'architect', label: 'Security Architect', icon: Building },
  { value: 'manager', label: 'Security Manager', icon: Users }
];

const experienceLevels = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'expert', label: 'Expert Level' }
];

export default function CybersecurityTaxonomyManager() {
  const { hasRole, loading: rolesLoading } = useUserRoles();
  const [positions, setPositions] = useState<TaxonomyPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPosition, setEditingPosition] = useState<TaxonomyPosition | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    position_title: '',
    category: '',
    core_duties: '',
    primary_skills: '',
    secondary_skills: '',
    soft_skills: '',
    experience_level: 'entry',
    certifications: '',
    tools_technologies: ''
  });

  useEffect(() => {
    if (hasRole('admin') || hasRole('hr')) {
      fetchPositions();
    }
  }, [hasRole]);

  const fetchPositions = async () => {
    try {
      const { data, error } = await supabase
        .from('cybersecurity_taxonomy')
        .select('*')
        .order('position_title');

      if (error) throw error;
      setPositions(data || []);
    } catch (error) {
      console.error('Error fetching positions:', error);
      toast.error('Failed to load taxonomy positions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      position_title: '',
      category: '',
      core_duties: '',
      primary_skills: '',
      secondary_skills: '',
      soft_skills: '',
      experience_level: 'entry',
      certifications: '',
      tools_technologies: ''
    });
  };

  const handleEdit = (position: TaxonomyPosition) => {
    setFormData({
      position_title: position.position_title,
      category: position.category,
      core_duties: position.core_duties.join('\n'),
      primary_skills: position.primary_skills.join('\n'),
      secondary_skills: position.secondary_skills.join('\n'),
      soft_skills: position.soft_skills.join('\n'),
      experience_level: position.experience_level,
      certifications: position.certifications.join('\n'),
      tools_technologies: position.tools_technologies.join('\n')
    });
    setEditingPosition(position);
  };

  const handleSave = async () => {
    if (!formData.position_title || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const positionData = {
        position_title: formData.position_title,
        category: formData.category,
        core_duties: formData.core_duties.split('\n').filter(item => item.trim()),
        primary_skills: formData.primary_skills.split('\n').filter(item => item.trim()),
        secondary_skills: formData.secondary_skills.split('\n').filter(item => item.trim()),
        soft_skills: formData.soft_skills.split('\n').filter(item => item.trim()),
        experience_level: formData.experience_level,
        certifications: formData.certifications.split('\n').filter(item => item.trim()),
        tools_technologies: formData.tools_technologies.split('\n').filter(item => item.trim())
      };

      let error;
      if (editingPosition) {
        const { error: updateError } = await supabase
          .from('cybersecurity_taxonomy')
          .update(positionData)
          .eq('id', editingPosition.id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('cybersecurity_taxonomy')
          .insert(positionData);
        error = insertError;
      }

      if (error) throw error;

      toast.success(editingPosition ? 'Position updated successfully' : 'Position created successfully');
      setEditingPosition(null);
      setShowCreateDialog(false);
      resetForm();
      fetchPositions();
    } catch (error) {
      console.error('Error saving position:', error);
      toast.error('Failed to save position');
    }
  };

  const handleDelete = async (positionId: string) => {
    if (!confirm('Are you sure you want to delete this position? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('cybersecurity_taxonomy')
        .delete()
        .eq('id', positionId);

      if (error) throw error;

      toast.success('Position deleted successfully');
      fetchPositions();
    } catch (error) {
      console.error('Error deleting position:', error);
      toast.error('Failed to delete position');
    }
  };

  if (rolesLoading) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">Checking access...</p>
        </CardContent>
      </Card>
    );
  }

  if (!hasRole('admin') && !hasRole('hr')) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">Access denied. Admin or HR role required.</p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return <div className="text-center py-8">Loading taxonomy manager...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Cybersecurity Taxonomy Manager</h1>
          <p className="text-muted-foreground mt-2">
            Manage cybersecurity position taxonomies, skills, and requirements
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button onClick={resetForm} className="min-h-[44px]">
              <Plus className="h-4 w-4 mr-2" />
              Add Position
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingPosition ? 'Edit Position' : 'Create New Position'}
              </DialogTitle>
              <DialogDescription>
                Define the taxonomy for a cybersecurity position including skills, duties, and requirements.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="position_title">Position Title</Label>
                  <Input
                    id="position_title"
                    value={formData.position_title}
                    onChange={(e) => setFormData(prev => ({ ...prev, position_title: e.target.value }))}
                    placeholder="e.g., Senior Cybersecurity Analyst"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_level">Experience Level</Label>
                <Select
                  value={formData.experience_level}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, experience_level: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="core_duties">Core Duties (one per line)</Label>
                  <Textarea
                    id="core_duties"
                    value={formData.core_duties}
                    onChange={(e) => setFormData(prev => ({ ...prev, core_duties: e.target.value }))}
                    placeholder="Monitor security events&#10;Investigate incidents&#10;Analyze threats"
                    rows={6}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="primary_skills">Primary Skills (one per line)</Label>
                  <Textarea
                    id="primary_skills"
                    value={formData.primary_skills}
                    onChange={(e) => setFormData(prev => ({ ...prev, primary_skills: e.target.value }))}
                    placeholder="SIEM platforms&#10;Incident response&#10;Threat analysis"
                    rows={6}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="secondary_skills">Secondary Skills (one per line)</Label>
                  <Textarea
                    id="secondary_skills"
                    value={formData.secondary_skills}
                    onChange={(e) => setFormData(prev => ({ ...prev, secondary_skills: e.target.value }))}
                    placeholder="Network security&#10;Vulnerability assessment&#10;Forensics"
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="soft_skills">Soft Skills (one per line)</Label>
                  <Textarea
                    id="soft_skills"
                    value={formData.soft_skills}
                    onChange={(e) => setFormData(prev => ({ ...prev, soft_skills: e.target.value }))}
                    placeholder="Analytical thinking&#10;Communication&#10;Problem solving"
                    rows={4}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="certifications">Certifications (one per line)</Label>
                  <Textarea
                    id="certifications"
                    value={formData.certifications}
                    onChange={(e) => setFormData(prev => ({ ...prev, certifications: e.target.value }))}
                    placeholder="Security+&#10;CISSP&#10;GCIH"
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tools_technologies">Tools & Technologies (one per line)</Label>
                  <Textarea
                    id="tools_technologies"
                    value={formData.tools_technologies}
                    onChange={(e) => setFormData(prev => ({ ...prev, tools_technologies: e.target.value }))}
                    placeholder="Splunk&#10;QRadar&#10;Wireshark"
                    rows={4}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowCreateDialog(false);
                    setEditingPosition(null);
                    resetForm();
                  }}
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  {editingPosition ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {positions.map((position) => {
          const category = categories.find(c => c.value === position.category);
          const experience = experienceLevels.find(e => e.value === position.experience_level);
          const Icon = category?.icon || Shield;
          
          return (
            <Card key={position.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{position.position_title}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline">{category?.label}</Badge>
                        <Badge variant="secondary">{experience?.label}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        handleEdit(position);
                        setShowCreateDialog(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDelete(position.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                      Core Duties ({position.core_duties.length})
                    </h4>
                    <div className="space-y-1">
                      {position.core_duties.slice(0, 3).map((duty, index) => (
                        <p key={index} className="text-xs text-muted-foreground">• {duty}</p>
                      ))}
                      {position.core_duties.length > 3 && (
                        <p className="text-xs text-muted-foreground">• +{position.core_duties.length - 3} more</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                      Primary Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {position.primary_skills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="default" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {position.primary_skills.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{position.primary_skills.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                      Certifications
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {position.certifications.slice(0, 3).map((cert, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {cert}
                        </Badge>
                      ))}
                      {position.certifications.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{position.certifications.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                      Tools & Tech
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {position.tools_technologies.slice(0, 3).map((tool, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tool}
                        </Badge>
                      ))}
                      {position.tools_technologies.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{position.tools_technologies.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {positions.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No taxonomy positions found.</p>
            <Button 
              variant="outline" 
              className="mt-4"
              onClick={() => setShowCreateDialog(true)}
            >
              Create Your First Position
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}