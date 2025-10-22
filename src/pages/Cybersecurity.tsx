import PageContainer from "@/components/layout/PageContainer";
import CybersecurityJobsHub from "@/components/cybersecurity/CybersecurityJobsHub";

export default function CybersecurityPage() {
  return (
    <PageContainer
      title="Cybersecurity Career Hub - Apply AI"
      description="Explore cybersecurity career paths with AI-powered job matching, comprehensive skill taxonomies, and industry-specific opportunities."
    >
      <CybersecurityJobsHub />
    </PageContainer>
  );
}