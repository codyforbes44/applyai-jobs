import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminTabsList from "./AdminTabsList";
import AdminTabsContent from "./AdminTabsContent";

export default function AdminDesktopView() {
  return (
    <Tabs defaultValue="ai-settings" className="w-full">
      <AdminTabsList />
      <AdminTabsContent />
    </Tabs>
  );
}