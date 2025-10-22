import { MobileAdminDashboard } from "./MobileAdminDashboard";
import { MobileAdminSection } from "./MobileAdminSection";
import AdminMobileSectionContent from "./AdminMobileSectionContent";

interface AdminMobileViewProps {
  activeSection: string | null;
  onSelectTab: (tab: string) => void;
  onBack: () => void;
}

export default function AdminMobileView({ activeSection, onSelectTab, onBack }: AdminMobileViewProps) {
  // Use the same section config as the desktop admin
  const getSectionTitle = (section: string) => {
    const titles: { [key: string]: string } = {
      'ai-settings': 'AI Configuration',
      'ai-access': 'API Keys & Access', 
      'advanced': 'Advanced Controls',
      'users': 'User Management',
      'analytics': 'Analytics Dashboard',
      'jobs': 'Job Management',
      'interviews': 'Interview System',
      'applications': 'Applications',
      'taxonomy': 'Job Taxonomy',
      'accessibility': 'Accessibility',
      'cybersecurity': 'Cybersecurity Hub',
      'security': 'Security Testing',
      'sigint': 'SIGINT',
      'page-access': 'Page Access Control',
      'elevenlabs-webhooks': 'ElevenLabs Webhooks',
      'xml-job-feeds': 'XML Job Feeds'
    };
    return titles[section] || section;
  };

  if (!activeSection) {
    return <MobileAdminDashboard onSelectTab={onSelectTab} />;
  }

  return (
    <MobileAdminSection title={getSectionTitle(activeSection)} onBack={onBack}>
      <AdminMobileSectionContent activeSection={activeSection} />
    </MobileAdminSection>
  );
}