import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePageAuth } from "@/hooks/usePageAuth";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminMobileView from "@/components/admin/AdminMobileView";

const Admin = () => {
  const isMobile = useIsMobile();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  
  // Require admin or hr role to access this page
  const { loading } = usePageAuth({ 
    requireAuth: true, 
    allowedRoles: ["admin", "hr"],
    redirectTo: "/auth"
  });

  const handleSelectTab = (tab: string) => {
    setActiveSection(tab);
  };

  const handleBack = () => {
    setActiveSection(null);
  };

  if (loading) {
    return null; // or a loading spinner
  }

  if (isMobile) {
    return (
      <Layout>
        <AdminMobileView
          activeSection={activeSection}
          onSelectTab={handleSelectTab}
          onBack={handleBack}
        />
      </Layout>
    );
  }

  // Desktop view - use AdminLayout directly without wrapper
  return <AdminLayout />;
};

export default Admin;
