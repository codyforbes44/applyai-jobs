import { useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar from "./AdminSidebar";
import AdminContentRenderer from "./AdminContentRenderer";
import AdminHeader from "./AdminHeader";

export default function AdminLayout() {
  const [activeTab, setActiveTab] = useState("ai-settings");

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full">
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        
        <div className="flex-1 flex flex-col">
          {/* Header with global trigger */}
          <header className="h-12 flex items-center border-b px-4">
            <SidebarTrigger />
          </header>

          <main className="flex-1 p-6">
            <AdminHeader />
            
            {/* Content area */}
            <div className="space-y-6">
              <AdminContentRenderer activeTab={activeTab} />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}