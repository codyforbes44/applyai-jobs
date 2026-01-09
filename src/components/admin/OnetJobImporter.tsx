import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ExternalLink, Download, Info } from "lucide-react";

interface ImportResult {
  success: boolean;
  jobs_created: number;
  message: string;
  errors?: string[];
}

export const OnetJobImporter = () => {
  const [isImporting, setIsImporting] = useState(false);
  const [lastImport, setLastImport] = useState<ImportResult | null>(null);
  const { toast } = useToast();

  const handleImport = async () => {
    setIsImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('onet-job-import');
      
      if (error) {
        throw error;
      }

      setLastImport(data);
      
      if (data.success) {
        toast({
          title: "Import Successful",
          description: `Created ${data.jobs_created} jobs from O*NET taxonomy`,
        });
      } else {
        toast({
          title: "Import Failed",
          description: data.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import Error",
        description: "Failed to import jobs from O*NET",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            O*NET Job Import
          </CardTitle>
          <CardDescription>
            Import standardized job descriptions from the O*NET occupational taxonomy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Data Source Disclosure:</strong> Job data imported through this tool is based on the 
              O*NET (Occupational Information Network) taxonomy, developed by the U.S. Department of Labor. 
              O*NET provides standardized occupational information including job descriptions, skills, 
              knowledge requirements, and work activities.
            </AlertDescription>
          </Alert>

          <div className="flex items-center gap-2">
            <Badge variant="outline">SOC Taxonomy</Badge>
            <Badge variant="outline">DOL Certified</Badge>
            <Badge variant="outline">Skills Framework</Badge>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              This import includes sample occupations from the following O*NET categories:
            </p>
            <ul className="text-sm text-muted-foreground ml-4 space-y-1">
              <li>• Computer and Mathematical Occupations (15-12xx)</li>
              <li>• Business and Financial Operations (13-11xx)</li>
              <li>• Management, Business, Science, and Arts (15-1xxx)</li>
            </ul>
          </div>

          <div className="flex items-center gap-4">
            <Button 
              onClick={handleImport}
              disabled={isImporting}
              className="flex items-center gap-2 min-h-[44px]"
            >
              <Download className="h-4 w-4" />
              {isImporting ? "Importing..." : "Import O*NET Jobs"}
            </Button>
            
            <a
              href="https://services.onetcenter.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:underline flex items-center gap-1"
            >
              Learn about O*NET Web Services
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {lastImport && (
            <div className="pt-4 border-t">
              <h4 className="font-medium mb-2">Last Import Results</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant={lastImport.success ? "default" : "destructive"}>
                    {lastImport.success ? "Success" : "Failed"}
                  </Badge>
                  <span className="text-sm">{lastImport.message}</span>
                </div>
                
                {lastImport.success && (
                  <p className="text-sm text-muted-foreground">
                    Jobs created: {lastImport.jobs_created}
                  </p>
                )}
                
                {lastImport.errors && lastImport.errors.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-destructive">Errors:</p>
                    {lastImport.errors.map((error, index) => (
                      <p key={index} className="text-sm text-destructive ml-2">• {error}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About O*NET Taxonomy</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The O*NET program is sponsored by the U.S. Department of Labor/Employment and Training Administration 
            and developed by the National Center for O*NET Development. It provides comprehensive occupational 
            information to support career exploration, education and training, and workforce development initiatives.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-medium mb-2">Key Features:</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Standardized Occupational Classification (SOC) codes</li>
                <li>• Detailed job descriptions and tasks</li>
                <li>• Skills, knowledge, and abilities frameworks</li>
                <li>• Work activities and context information</li>
              </ul>
            </div>
            
            <div>
              <h5 className="font-medium mb-2">Data Quality:</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Government-validated content</li>
                <li>• Regular updates and maintenance</li>
                <li>• Industry expert review process</li>
                <li>• Cross-referenced with labor market data</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-2">
            <a
              href="https://www.onetcenter.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              O*NET Resource Center
              <ExternalLink className="h-3 w-3" />
            </a>
            <span className="text-muted-foreground">•</span>
            <a
              href="https://www.onetonline.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              O*NET OnLine
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};