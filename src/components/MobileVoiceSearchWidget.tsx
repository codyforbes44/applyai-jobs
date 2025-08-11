
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

const PHONE_NUMBER = "+12512775924";

const MobileVoiceSearchWidget = () => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return null;
  }

  const initiatePhoneCall = () => {
    window.location.href = `tel:${PHONE_NUMBER}`;
  };

  return (
    <Card className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-72 bg-primary/95 text-primary-foreground shadow-xl border-primary/20 animate-in slide-in-from-bottom-2">
      <CardContent className="p-4">
        <Button 
          onClick={initiatePhoneCall}
          variant="secondary"
          size="sm"
          className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border-white/30"
          aria-label="Call Now: (251) APPLY-AI"
        >
          <Phone className="h-4 w-4 mr-2" />
          Call Now: (251) APPLY-AI
        </Button>
      </CardContent>
    </Card>
  );
};

export default MobileVoiceSearchWidget;
