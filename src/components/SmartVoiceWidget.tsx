import { useAuth } from "@/hooks/useAuth";
import { VoiceSearchWidget } from "./VoiceSearchWidget";
import { PublicVoiceWidget } from "./PublicVoiceWidget";

interface SmartVoiceWidgetProps {
  position?: "bottom-center" | "bottom-right";
}

export const SmartVoiceWidget = ({ position = "bottom-center" }: SmartVoiceWidgetProps) => {
  const { user } = useAuth();
  
  // Use authenticated voice widget for logged-in users, public widget for anonymous users
  if (user) {
    return <VoiceSearchWidget position={position} />;
  }
  
  return <PublicVoiceWidget position={position} />;
};