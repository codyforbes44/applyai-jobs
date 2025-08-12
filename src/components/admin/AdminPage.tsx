import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminHeader from "./AdminHeader";
import AdminLayout from "./AdminLayout";
import AdminMobileView from "./AdminMobileView";

export default function AdminPage() {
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
}