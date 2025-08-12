import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Copy } from "lucide-react";

export default function AIChatEmbedSection() {
  const [embedCopied, setEmbedCopied] = useState(false);

  const embedCode = `<iframe 
  src="${window.location.origin}/ai-chat" 
  width="100%" 
  height="600" 
  frameborder="0" 
  title="AIApply AI Chat">
</iframe>`;

  const handleCopyEmbed = async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy embed code:', err);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ExternalLink className="h-5 w-5 text-primary" />
          Embed on Your Website
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Copy the code below to embed the AIApply ∴ AI Chat window on your website:
        </p>
        
        <div className="relative">
          <pre className="bg-muted p-3 rounded-lg text-xs overflow-x-auto border">
            <code>{embedCode}</code>
          </pre>
          <Button
            size="sm"
            variant="outline"
            onClick={handleCopyEmbed}
            className="absolute top-2 right-2 gap-1"
          >
            <Copy className="h-3 w-3" />
            {embedCopied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
        
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Responsive design adapts to your website</p>
          <p>• No setup required - just paste the code</p>
          <p>• Works on any HTML website or platform</p>
        </div>
      </CardContent>
    </Card>
  );
}