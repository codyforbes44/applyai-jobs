import { VoiceWidget } from "./VoiceWidget";

interface SmartVoiceWidgetProps {
  position?: "bottom-center" | "bottom-right";
}

export const SmartVoiceWidget = ({ position = "bottom-center" }: SmartVoiceWidgetProps) => {
  return <VoiceWidget position={position} />;
};