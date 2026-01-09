import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface JobCatalogItem {
  id: string;
  position_category: string;
  position_title: string;
  standard_description: string;
  standard_requirements: string[];
  base_annual_salary: number;
  is_active: boolean;
  created_at: string;
}

export const JobCatalogManager = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Fetch catalog items
  const { data: catalogItems, isLoading } = useQuery({
    queryKey: ['job-catalog'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('job_catalog')
        .select('*')
        .order('position_category', { ascending: true });
      
      if (error) throw error;
      return data as JobCatalogItem[];
    }
  });

  // Toggle active status
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('job_catalog')
        .update({ is_active: !is_active })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-catalog'] });
      toast({
        title: "Status Updated",
        description: "Catalog item status has been changed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Delete catalog item
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('job_catalog')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-catalog'] });
      toast({
        title: "Deleted",
        description: "Catalog item has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const categoryColors: Record<string, string> = {
    cybersecurity: "bg-red-500/10 text-red-500 border-red-500/20",
    nursing: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    trucking: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    software_engineering: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    healthcare: "bg-green-500/10 text-green-500 border-green-500/20",
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold">Job Catalog Manager</h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Manage standardized position templates for multi-company applications
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="min-h-[44px] w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Position
        </Button>
      </div>

      {/* Catalog Grid */}
      <div className="grid gap-4">
        {catalogItems?.map((item) => (
          <Card key={item.id} className={!item.is_active ? 'opacity-60' : ''}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CardTitle>{item.position_title}</CardTitle>
                    {item.is_active ? (
                      <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="bg-muted border-muted-foreground/20">
                        <XCircle className="h-3 w-3 mr-1" />
                        Inactive
                      </Badge>
                    )}
                  </div>
                  <Badge 
                    variant="outline" 
                    className={categoryColors[item.position_category] || 'bg-muted'}
                  >
                    {item.position_category.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <div className="flex gap-2 flex-wrap sm:flex-nowrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => toggleActiveMutation.mutate({ 
                      id: item.id, 
                      is_active: item.is_active 
                    })}
                  >
                    {item.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-[44px] min-w-[44px]"
                    onClick={() => setEditingId(item.id)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-[44px] min-w-[44px]"
                    onClick={() => {
                      if (confirm('Delete this catalog item?')) {
                        deleteMutation.mutate(item.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <CardDescription>{item.standard_description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Base Annual Salary:</p>
                  <Badge variant="secondary">
                    ${item.base_annual_salary.toLocaleString()}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">Standard Requirements:</p>
                  <ul className="text-sm space-y-1">
                    {item.standard_requirements.slice(0, 3).map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        <span className="text-muted-foreground">{req}</span>
                      </li>
                    ))}
                    {item.standard_requirements.length > 3 && (
                      <li className="text-muted-foreground text-xs">
                        +{item.standard_requirements.length - 3} more requirements
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {catalogItems?.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No catalog positions yet</p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Position
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
