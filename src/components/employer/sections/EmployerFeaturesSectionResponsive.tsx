import { useIsMobile } from "@/hooks/use-mobile";
import EmployerFeaturesSection from "../EmployerFeaturesSection";
import { MobileEmployerFeaturesSection } from "../MobileEmployerFeaturesSection";

interface EmployerFeaturesSectionResponsiveProps {
  onStartChat: () => void;
}

export default function EmployerFeaturesSectionResponsive({ onStartChat }: EmployerFeaturesSectionResponsiveProps) {
  const isMobile = useIsMobile();
  
  return isMobile ? (
    <MobileEmployerFeaturesSection onStartChat={onStartChat} />
  ) : (
    <EmployerFeaturesSection onStartChat={onStartChat} />
  );
}