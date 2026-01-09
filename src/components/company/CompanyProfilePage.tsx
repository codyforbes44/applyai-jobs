import React from "react";
import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import CompanyProfileHeader from "./CompanyProfileHeader";
import CompanyProfileContent from "./CompanyProfileContent";
import { CompanyProfileForm } from "./CompanyProfileForm";
import CompanyProfileLoading from "./CompanyProfileLoading";
import CompanyProfileError from "./CompanyProfileError";
import { useCompanyProfile } from "@/hooks/useCompanyProfile";
import { ResponsiveContainer } from "@/components/ui/responsive";

export default function CompanyProfilePage() {
  const { user } = useAuth();
  const { profile, loading, error, refetch, deleteProfile } = useCompanyProfile();
  const [isEditing, setIsEditing] = React.useState(false);

  const handleEditSuccess = () => {
    setIsEditing(false);
    refetch();
  };

  if (!user) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Please sign in to manage your company profile.</p>
        </div>
      </Layout>
    );
  }

  if (loading) {
    return <CompanyProfileLoading />;
  }

  if (error) {
    return <CompanyProfileError error={error} onRetry={refetch} />;
  }

  if (isEditing || !profile) {
    return (
      <Layout>
        <SEO 
          title="Company Profile"
          description="Create and manage your company profile to attract top talent"
        />
        <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
          <CompanyProfileHeader 
            title={profile ? "Edit Company Profile" : "Create Company Profile"}
            description={profile ? "Update your company information" : "Create a compelling company profile to attract the best candidates"}
          />
          
          <CompanyProfileForm 
            initialData={profile || undefined}
            onSuccess={handleEditSuccess}
          />
          
          {profile && (
            <div className="mt-6 text-center">
              <button 
                onClick={() => setIsEditing(false)}
                className="text-muted-foreground hover:text-foreground min-h-[44px]"
              >
                Cancel
              </button>
            </div>
          )}
        </ResponsiveContainer>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title={`${profile.company_name} - Company Profile`}
        description={profile.description || `Learn more about ${profile.company_name}`}
      />
      <ResponsiveContainer maxWidth="lg" padding="md" className="py-6 sm:py-8">
        <CompanyProfileContent
          profile={profile}
          onEdit={() => setIsEditing(true)}
          onDelete={deleteProfile}
        />
      </ResponsiveContainer>
    </Layout>
  );
}
