import { Button } from "@/components/ui/button";
import { Video, Mic, MicOff, VideoOff, ShieldCheck, Lock } from "lucide-react";

interface MobileVideoAreaProps {
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  showRecordingIndicator?: boolean;
}

export const MobileVideoArea = ({ 
  videoEnabled, 
  audioEnabled, 
  setVideoEnabled, 
  setAudioEnabled,
  showRecordingIndicator = false
}: MobileVideoAreaProps) => {
  return (
    <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative min-h-[200px]">
      <div className="text-white text-center">
        <Video className="h-6 w-6 mx-auto mb-2" />
        <p className="text-sm">{showRecordingIndicator ? "Recording in progress" : "Camera Preview"}</p>
        {!showRecordingIndicator && (
          <p className="text-xs opacity-75 mt-1">Check your video and audio</p>
        )}
      </div>
      
      {/* Mobile Controls - Larger touch targets */}
      <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-3">
        <Button
          size="sm"
          variant={videoEnabled ? "default" : "destructive"}
          onClick={() => setVideoEnabled(!videoEnabled)}
          className="h-10 w-10 p-0"
        >
          {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </Button>
        <Button
          size="sm"
          variant={audioEnabled ? "default" : "destructive"}
          onClick={() => setAudioEnabled(!audioEnabled)}
          className="h-10 w-10 p-0"
        >
          {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </Button>
      </div>

      {/* Trust badges */}
      <div className="absolute top-3 left-3 flex flex-col gap-1 text-[10px] text-white/80">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3 w-3 text-success" />
          <span>Encrypted access</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Lock className="h-3 w-3 text-primary" />
          <span>GDPR/CCPA</span>
        </div>
      </div>
    </div>
  );
};