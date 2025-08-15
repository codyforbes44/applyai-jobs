import { useIsMobile } from "@/hooks/use-mobile";
import { HomePage } from "./HomePage";
import { MobileHomePage } from "./MobileHomePage";

export const ResponsiveHomePage = () => {
  const isMobile = useIsMobile();
  
  return isMobile ? <MobileHomePage /> : <HomePage />;
};