import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Building, Globe, MapPin, Calendar, Users, Mail, Phone, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompanyProfileContentProps {
  profile: any;
  onEdit: () => void;
  onDelete: () => Promise<any>;
}

export default function CompanyProfileContent({ profile, onEdit, onDelete }: CompanyProfileContentProps) {
  const { toast } = useToast();

  const handleDelete = async () => {
    const result = await onDelete();
    if (result.success) {
      toast({
        title: "Success",
        description: "Company profile deleted successfully",
      });
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete company profile",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold">{profile.company_name}</h1>
          <p className="text-muted-foreground mt-1">Company Profile</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={onEdit} variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Company Profile</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete your company profile? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Company Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-start gap-4">
              {profile.logo_url ? (
                <img 
                  src={profile.logo_url} 
                  alt={`${profile.company_name} logo`}
                  className="w-16 h-16 object-contain rounded-lg border"
                />
              ) : (
                <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                  <Building className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1">
                <CardTitle className="text-2xl">{profile.company_name}</CardTitle>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                  {profile.industry && (
                    <span className="flex items-center gap-1">
                      <Building className="h-4 w-4" />
                      {profile.industry}
                    </span>
                  )}
                  {profile.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {profile.location}
                    </span>
                  )}
                  {profile.company_size && (
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {profile.company_size}
                    </span>
                  )}
                  {profile.founded_year && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Founded {profile.founded_year}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          {profile.description && (
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{profile.description}</p>
            </CardContent>
          )}
        </Card>

        {/* Company Culture */}
        {profile.culture_description && (
          <Card>
            <CardHeader>
              <CardTitle>Company Culture</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{profile.culture_description}</p>
            </CardContent>
          </Card>
        )}

        {/* Benefits */}
        {profile.benefits && profile.benefits.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Benefits & Perks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.benefits.map((benefit: string) => (
                  <Badge key={benefit} variant="secondary">
                    {benefit}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={profile.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {profile.website}
                </a>
              </div>
            )}
            {profile.contact_email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={`mailto:${profile.contact_email}`}
                  className="text-primary hover:underline"
                >
                  {profile.contact_email}
                </a>
              </div>
            )}
            {profile.contact_phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={`tel:${profile.contact_phone}`}
                  className="text-primary hover:underline"
                >
                  {profile.contact_phone}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}