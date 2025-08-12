import { Badge } from "@/components/ui/badge";
import { Settings } from "lucide-react";

export default function AdminHeader() {
  return (
    <div className="mb-8">
      <Badge variant="outline" className="mb-4 px-3 py-1">
        <Settings className="h-4 w-4 mr-2" />
        Administrative Dashboard
      </Badge>
      <h1 className="text-4xl font-bold text-foreground mb-4">Apply AI Admin</h1>
      <p className="text-xl text-muted-foreground max-w-2xl">
        Manage your AI-powered recruitment platform with advanced analytics, settings, and integrations
      </p>
    </div>
  );
}