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

  // Always wrap with Layout for consistent header/footer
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

  return (
    <Layout>
      <AdminLayout />
    </Layout>
  );
};

export default Admin;
