import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar from "./AdminSidebar";
import AdminContentRenderer from "./AdminContentRenderer";
import { useAdminNavigation } from "@/hooks/useAdminNavigation";

export default function AdminLayout() {
  const { activeTab, changeTab } = useAdminNavigation();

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
        
        <AdminSidebar activeTab={activeTab} onTabChange={changeTab} />
      </div>
    </SidebarProvider>
  );
}