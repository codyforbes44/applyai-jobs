import { useIsMobile } from "@/hooks/use-mobile";
import EmployerBenefitsSection from "../EmployerBenefitsSection";
import { MobileEmployerBenefitsSection } from "../MobileEmployerBenefitsSection";

export default function EmployerBenefitsSectionResponsive() {
  const isMobile = useIsMobile();
  
  return isMobile ? (
    <MobileEmployerBenefitsSection />
  ) : (
    <EmployerBenefitsSection />
  );
}