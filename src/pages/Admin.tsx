import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminMobileView from "@/components/admin/AdminMobileView";

const Admin = () => {
  const isMobile = useIsMobile();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const handleSelectTab = (tab: string) => {
    setActiveSection(tab);
  };

  const handleBack = () => {
    setActiveSection(null);
  };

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
