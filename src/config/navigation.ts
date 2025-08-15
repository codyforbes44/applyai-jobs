import { 
  Home, 
  FileText, 
  Shield, 
  MessageCircle, 
  Building2, 
  User,
  LayoutDashboard,
  Target,
  BookOpen,
  Puzzle,
  Calendar,
  BarChart3,
  Settings,
  Users
} from 'lucide-react';
import { type NavigationItem, type AppRole } from '@/types/common';

export const publicNavigation: NavigationItem[] = [
  { name: "Home", href: "/", icon: Home },
  { name: "Jobs", href: "/jobs", icon: FileText },
  { name: "Cybersecurity Hub", href: "/cybersecurity", icon: Shield },
  { name: "Platform Guide", href: "/guide", icon: MessageCircle },
  { name: "Employment Partners", href: "/employer-partnership", icon: Building2 },
];

export const navigationSections = {
  main: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, description: "Overview and quick actions" },
    { name: "Jobs", href: "/jobs", icon: FileText, description: "Browse and apply to jobs" },
    { name: "Recommendations", href: "/recommendations", icon: Target, description: "AI-powered job suggestions" },
    { name: "Interview Prep", href: "/interview-prep", icon: BookOpen, description: "Practice and prepare" },
  ] as NavigationItem[],
  
  tools: [
    { name: "Integrations", href: "/integrations", icon: Puzzle, description: "Connect external tools" },
    { name: "AIApply ∴ AI", href: "/applyai-gm", icon: Shield, roles: ["admin"] as AppRole[], description: "Sovereign Reality Engine AI" },
  ] as NavigationItem[],
  
  admin: [
    { name: "Admin Panel", href: "/admin", icon: Settings, roles: ["admin", "hr"] as AppRole[], description: "System administration" },
    { name: "User Management", href: "/admin?tab=users", icon: Users, roles: ["admin"] as AppRole[], description: "Manage system users" },
    { name: "Analytics", href: "/admin?tab=analytics", icon: BarChart3, roles: ["admin", "hr"] as AppRole[], description: "View system analytics" },
  ] as NavigationItem[],
  
  account: [
    { name: "Profile", href: "/profile", icon: User, description: "Personal information and settings" },
    { name: "Company Profile", href: "/company-profile", icon: Building2, roles: ["admin", "hr"] as AppRole[], description: "Manage company information" },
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