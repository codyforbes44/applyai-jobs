import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const TechnicalStatus = () => {
  return (
    <Card className="border-muted">
      <CardHeader>
        <CardTitle className="text-lg">Technical Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Connection:</span>
          <Badge variant="success">Stable</Badge>
        </div>
        <div className="flex justify-between">
          <span>Video Quality:</span>
          <Badge variant="default">HD</Badge>
        </div>
        <div className="flex justify-between">
          <span>Audio Quality:</span>
          <Badge variant="default">Clear</Badge>
        </div>
      </CardContent>
    </Card>
  );
};