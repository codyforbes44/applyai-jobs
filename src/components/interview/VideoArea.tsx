import { Button } from "@/components/ui/button";
import { Video, Mic, MicOff, VideoOff, ShieldCheck, Lock } from "lucide-react";

interface VideoAreaProps {
  videoEnabled: boolean;
  audioEnabled: boolean;
  setVideoEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  showRecordingIndicator?: boolean;
}

export const VideoArea = ({ 
  videoEnabled, 
  audioEnabled, 
  setVideoEnabled, 
  setAudioEnabled,
  showRecordingIndicator = false
}: VideoAreaProps) => {
  return (
    <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative">
      <div className="text-white text-center">
        <Video className="h-8 w-8 mx-auto mb-2" />
        <p>{showRecordingIndicator ? "You are being recorded" : "Camera Preview"}</p>
        {!showRecordingIndicator && (
          <p className="text-sm opacity-75">Make sure you can see yourself clearly</p>
        )}
      </div>
      
      <div className="absolute bottom-4 left-4 flex gap-2">
        <Button
          size="sm"
          variant={videoEnabled ? "default" : "destructive"}
          onClick={() => setVideoEnabled(!videoEnabled)}
        >
          {videoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </Button>
        <Button
          size="sm"
          variant={audioEnabled ? "default" : "destructive"}
          onClick={() => setAudioEnabled(!audioEnabled)}
        >
          {audioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </Button>
      </div>

      {/* Trust badges */}
      <div className="absolute top-4 left-4 flex flex-col gap-1 text-xs text-white/80">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-success" />
          <span>Encrypted, permission-based access</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-primary" />
          <span>GDPR/CCPA compliant</span>
        </div>
      </div>
    </div>
  );
};