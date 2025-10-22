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
      <div className="flex w-full">
        <div className="flex-1 flex flex-col">
          {/* Header with sidebar trigger */}
          <div className="h-14 flex items-center border-b px-6">
            <SidebarTrigger />
            <div className="ml-4 flex-1">
              <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            </div>
          </div>

          {/* Content area */}
          <div className="flex-1 p-6 overflow-auto">
            <div className="max-w-7xl mx-auto">
              <AdminContentRenderer activeTab={activeTab} />
            </div>
          </div>
        </div>
        
        <AdminSidebar activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setSearchParams({ tab }); }} />
      </div>
    </SidebarProvider>
  );
}