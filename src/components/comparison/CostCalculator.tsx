import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export const CostCalculator = () => {
  const [positions, setPositions] = useState(5);
  const [avgSalary, setAvgSalary] = useState(75000);

  const traditionalCost = (positions * 5000) + (positions * 200);
  const aiToolCost = positions * 100 * 50;
  const tenstreetCost = positions * 3500;
  const applyAiCost = positions * 199;

  return (
    <section className="py-12 sm:py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">Cost Comparison Calculator</h2>
          <p className="text-base sm:text-lg text-muted-foreground">See your potential savings with Apply AI</p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Calculate Your Costs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Number of positions to fill per year: {positions}</Label>
              <Slider
                value={[positions]}
                onValueChange={(val) => setPositions(val[0])}
                min={1}
                max={50}
                step={1}
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="salary">Average position salary</Label>
              <Input
                id="salary"
                type="number"
                value={avgSalary}
                onChange={(e) => setAvgSalary(Number(e.target.value))}
                className="max-w-xs"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">Traditional ATS</CardTitle>
              <p className="text-xs text-muted-foreground">Greenhouse, Lever, Workday</p>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">${traditionalCost.toLocaleString()}</div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• ${(positions * 5000).toLocaleString()} base cost</p>
                <p>• ${(positions * 200).toLocaleString()} background checks</p>
                <p>• 12-month minimum</p>
                <p className="text-yellow-600 font-medium">+ Hidden fees</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">AI Hiring Tools</CardTitle>
              <p className="text-xs text-muted-foreground">HireVue, Pymetrics</p>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">${aiToolCost.toLocaleString()}</div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• $50 per assessment</p>
                <p>• ~100 candidates per position</p>
                <p>• No security included</p>
                <p className="text-yellow-600 font-medium">+ Separate ATS needed</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-muted">
            <CardHeader>
              <CardTitle className="text-lg">Tenstreet</CardTitle>
              <p className="text-xs text-muted-foreground">Transportation Industry</p>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">${tenstreetCost.toLocaleString()}</div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• ~$3,500 per driver</p>
                <p>• MVR & DOT compliance</p>
                <p>• Industry-specific only</p>
                <p className="text-yellow-600 font-medium">Limited to trucking</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg text-primary">Apply AI</CardTitle>
              <p className="text-xs text-primary/80">All Industries</p>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary mb-4">${applyAiCost.toLocaleString()}</div>
              <div className="space-y-2 text-sm">
                <p className="font-medium">• $199/position/month</p>
                <p className="font-medium">• Unlimited interviews</p>
                <p className="font-medium">• All security included</p>
                <p className="text-primary font-bold">✓ No hidden fees</p>
              </div>
              <div className="mt-4 pt-4 border-t border-primary/20">
                <p className="text-sm font-bold text-primary">
                  Save ${Math.max(0, traditionalCost - applyAiCost).toLocaleString()}/year vs Traditional ATS
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
