import { useIsMobile } from "@/hooks/use-mobile";
import EmployerHeroSection from "../EmployerHeroSection";
import { MobileEmployerHeroSection } from "../MobileEmployerHeroSection";

interface EmployerHeroSectionResponsiveProps {
  onStartChat: () => void;
}

export default function EmployerHeroSectionResponsive({ onStartChat }: EmployerHeroSectionResponsiveProps) {
  const isMobile = useIsMobile();
  
  return isMobile ? (
    <MobileEmployerHeroSection onStartChat={onStartChat} />
  ) : (
    <EmployerHeroSection onStartChat={onStartChat} />
  );
}