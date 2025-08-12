import AdminContentRenderer from "./AdminContentRenderer";

interface AdminTabsContentProps {
  activeTab: string;
}

export default function AdminTabsContent({ activeTab }: AdminTabsContentProps) {
  return <AdminContentRenderer activeTab={activeTab} />;
}