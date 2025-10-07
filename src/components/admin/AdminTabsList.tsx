import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { 
  Settings, 
  Key, 
  Users, 
  BarChart3, 
  Briefcase, 
  Zap, 
  Calendar, 
  FileCheck, 
  Cog, 
  Shield,
  Target,
  Accessibility,
  Lock,
  MessageCircle,
  Activity,
  ShieldCheck
} from "lucide-react";

export default function AdminTabsList() {
  const navigate = useNavigate();
  return (
    <TabsList className="grid w-full grid-cols-4 lg:grid-cols-16 mb-8 bg-accent/30">
      <TabsTrigger value="production" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
        <Activity className="h-4 w-4" />
        <span className="hidden sm:inline">Production</span>
      </TabsTrigger>
      <TabsTrigger value="ai-settings" className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
        <Settings className="h-4 w-4" />
        <span className="hidden sm:inline">AI Settings</span>
      </TabsTrigger>
      <TabsTrigger value="ai-access" className="flex items-center gap-2">
        <Key className="h-4 w-4" />
        <span className="hidden sm:inline">AI Access</span>
      </TabsTrigger>
      <TabsTrigger value="users" className="flex items-center gap-2">
        <Users className="h-4 w-4" />
        <span className="hidden sm:inline">Users</span>
      </TabsTrigger>
      <TabsTrigger value="analytics" className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4" />
        <span className="hidden sm:inline">Analytics</span>
      </TabsTrigger>
      <TabsTrigger value="jobs" className="flex items-center gap-2">
        <Briefcase className="h-4 w-4" />
        <span className="hidden sm:inline">Jobs</span>
      </TabsTrigger>
      <TabsTrigger value="webhooks" className="flex items-center gap-2">
        <Zap className="h-4 w-4" />
        <span className="hidden sm:inline">Webhooks</span>
      </TabsTrigger>
      <TabsTrigger value="interviews" className="flex items-center gap-2">
        <Calendar className="h-4 w-4" />
        <span className="hidden sm:inline">Interviews</span>
      </TabsTrigger>
      <TabsTrigger value="applications" className="flex items-center gap-2">
        <FileCheck className="h-4 w-4" />
        <span className="hidden sm:inline">Applications</span>
      </TabsTrigger>
      <TabsTrigger value="advanced" className="flex items-center gap-2">
        <Cog className="h-4 w-4" />
        <span className="hidden sm:inline">Advanced</span>
      </TabsTrigger>
      <TabsTrigger value="taxonomy" className="flex items-center gap-2">
        <Target className="h-4 w-4" />
        <span className="hidden sm:inline">Taxonomy</span>
      </TabsTrigger>
      <TabsTrigger value="security" className="flex items-center gap-2">
        <Shield className="h-4 w-4" />
        <span className="hidden sm:inline">Security</span>
      </TabsTrigger>
      <TabsTrigger value="accessibility" className="flex items-center gap-2">
        <Accessibility className="h-4 w-4" />
        <span className="hidden sm:inline">Accessibility</span>
      </TabsTrigger>
      <TabsTrigger value="cybersecurity" className="flex items-center gap-2">
        <Lock className="h-4 w-4" />
        <span className="hidden sm:inline">Cybersecurity</span>
      </TabsTrigger>
      <TabsTrigger value="partnership-chat" className="flex items-center gap-2">
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Partnership Chat</span>
      </TabsTrigger>
      <TabsTrigger 
        value="soc2" 
        className="flex items-center gap-2"
        onClick={() => navigate('/soc2-compliance')}
      >
        <ShieldCheck className="h-4 w-4" />
        <span className="hidden sm:inline">SOC2</span>
      </TabsTrigger>
    </TabsList>
  );
}