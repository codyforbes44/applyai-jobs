import { MobileAdminDashboard } from "./MobileAdminDashboard";
import { MobileAdminSection } from "./MobileAdminSection";
import AdminMobileSectionContent from "./AdminMobileSectionContent";

interface AdminMobileViewProps {
  activeSection: string | null;
  onSelectTab: (tab: string) => void;
  onBack: () => void;
}

export default function AdminMobileView({ activeSection, onSelectTab, onBack }: AdminMobileViewProps) {
  const getSectionTitle = (section: string) => {
    const titles: { [key: string]: string } = {
      'ai-settings': 'AI Settings',
      'analytics': 'Analytics',
      'jobs': 'Jobs Manager',
      'zapier': 'Zapier Integration',
      'onet': 'O*NET Import'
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