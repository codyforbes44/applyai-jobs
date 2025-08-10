import { Phone, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";

const MobileVoiceSearchWidget = () => {
  const isMobile = useIsMobile();

  // Only show on mobile devices
  if (!isMobile) {
    return null;
  }

  const handleVoiceSearch = () => {
    // Use tel: protocol to initiate phone call
    window.location.href = "tel:+12512775924";
  };

  return (
    <Card className="fixed bottom-4 right-4 z-50 w-72 bg-primary/95 text-primary-foreground shadow-xl border-primary/20 animate-in slide-in-from-bottom-2">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 rounded-full p-2">
            <Mic className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm font-semibold">Voice Job Search</CardTitle>
            <CardDescription className="text-xs text-primary-foreground/80">
              Call for instant assistance
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-primary-foreground/90 mb-3">
          Get personalized job recommendations by speaking with our AI assistant
        </p>
        <Button 
          onClick={handleVoiceSearch}
          variant="secondary"
          size="sm"
          className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border-white/30"
        >
          <Phone className="h-4 w-4 mr-2" />
          Call Now: (251) 277-5924
        </Button>
      </CardContent>
    </Card>
  );
};

export default MobileVoiceSearchWidget;