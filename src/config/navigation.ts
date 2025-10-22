import { 
  FileText, 
  Shield, 
  MessageCircle, 
  Building2, 
  User,
  LayoutDashboard,
  Target,
  BookOpen,
  Puzzle,
  BarChart3,
  Settings,
  Users,
  ShieldCheck,
  Lock,
  Globe,
  LogIn
} from 'lucide-react';
import { type NavigationItem, type AppRole } from '@/types/common';

// Public navigation - accessible to all users
export const publicNavigation: NavigationItem[] = [
  { name: "Jobs", href: "/jobs", icon: FileText, description: "Browse open positions" },
  { name: "How It Works", href: "/guide", icon: MessageCircle, description: "Learn about our platform" },
  { name: "Employers", href: "/employer-partnership", icon: Building2, description: "Partner with us" },
  { name: "Sign In", href: "/auth", icon: LogIn, description: "Access your account" },
];

// Authenticated user navigation - organized by function
export const navigationSections = {
  // Core job seeker features
  main: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, description: "Overview and quick actions" },
    { name: "Jobs", href: "/jobs", icon: FileText, description: "Browse and apply to jobs" },
    { name: "Recommendations", href: "/recommendations", icon: Target, description: "AI-powered job matches" },
    { name: "Interview Prep", href: "/interview-prep", icon: BookOpen, description: "Practice and prepare" },
  ] as NavigationItem[],
  
  // Tools and integrations
  tools: [
    { name: "Integrations", href: "/integrations", icon: Puzzle, description: "Connect external tools" },
  ] as NavigationItem[],
  
  // Administrative functions - role-restricted
  admin: [
    { name: "Admin Panel", href: "/admin", icon: Settings, roles: ["admin", "hr"] as AppRole[], description: "System administration" },
    { name: "User Management", href: "/admin?tab=users", icon: Users, roles: ["admin"] as AppRole[], description: "Manage users and roles" },
    { name: "Analytics", href: "/admin?tab=analytics", icon: BarChart3, roles: ["admin", "hr"] as AppRole[], description: "System analytics" },
    { name: "Security", href: "/security", icon: ShieldCheck, roles: ["admin"] as AppRole[], description: "Security dashboard" },
    { name: "SOC2 Compliance", href: "/soc2-compliance", icon: Lock, roles: ["admin"] as AppRole[], description: "Compliance monitoring" },
    { name: "AIApply ∴ AI", href: "/applyai-gm", icon: Shield, roles: ["admin"] as AppRole[], description: "Sovereign AI Engine" },
  ] as NavigationItem[],
  
  // User account settings
  account: [
    { name: "Profile", href: "/profile", icon: User, description: "Personal information" },
    { name: "Company Profile", href: "/company-profile", icon: Building2, roles: ["admin", "hr", "employer"] as AppRole[], description: "Company settings" },
  ] as NavigationItem[]
};

// Flatten all navigation items for search/lookup
export const allNavigationItems = [
  ...publicNavigation,
  ...navigationSections.main,
  ...navigationSections.tools,
  ...navigationSections.admin,
  ...navigationSections.account
];