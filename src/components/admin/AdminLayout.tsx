import { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useSearchParams } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminContentRenderer from "./AdminContentRenderer";
import AdminHeader from "./AdminHeader";

export default function AdminLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>(searchParams.get("tab") || "ai-settings");

  useEffect(() => {
    const tab = searchParams.get("tab") || "ai-settings";
    setActiveTab((prev) => (prev !== tab ? tab : prev));
  }, [searchParams]);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full">
        <AdminSidebar activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSearchParams({ tab }); }} />
        
        <div className="flex-1 flex flex-col bg-background">
          {/* Header with global trigger */}
          <header className="h-14 flex items-center border-b px-6 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger />
            <div className="ml-4 flex-1">
              <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-auto">
            {/* Content area with better spacing */}
            <div className="max-w-7xl mx-auto">
              <AdminContentRenderer activeTab={activeTab} />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}