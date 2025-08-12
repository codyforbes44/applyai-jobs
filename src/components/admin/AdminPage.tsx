import { useState } from "react";
import Layout from "@/components/Layout";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminHeader from "./AdminHeader";
import AdminDesktopView from "./AdminDesktopView";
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

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isMobile && <AdminHeader />}
        
        {isMobile ? (
          <AdminMobileView
            activeSection={activeSection}
            onSelectTab={handleSelectTab}
            onBack={handleBack}
          />
        ) : (
          <AdminDesktopView />
        )}
      </div>
    </Layout>
  );
}