import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, DollarSign, Clock } from "lucide-react";

export const ROICalculator = () => {
  const [inputs, setInputs] = useState({
    avgSalary: 80000,
    hiresPerYear: 20,
    currentTimeToHire: 45,
    currentCostPerHire: 5000,
    screeningHoursPerApplication: 2,
  });

  const handleInputChange = (field: string, value: string) => {
    setInputs({ ...inputs, [field]: parseFloat(value) || 0 });
  };

  // Calculation logic
  const timeSavings = Math.round(inputs.currentTimeToHire * 0.75); // 75% reduction
  const newTimeToHire = inputs.currentTimeToHire - timeSavings;
  const costSavingsPerHire = Math.round(inputs.currentCostPerHire * 0.6); // 60% cost reduction
  const annualCostSavings = costSavingsPerHire * inputs.hiresPerYear;
  const screeningTimeSaved = Math.round(inputs.screeningHoursPerApplication * 0.8 * inputs.hiresPerYear * 10); // 80% savings, assuming 10 applications per hire
  const annualROI = annualCostSavings - (199 * 12); // Assuming Professional plan

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <Calculator className="h-8 w-8 text-primary" />
          <CardTitle className="text-3xl">ROI Calculator</CardTitle>
        </div>
        <p className="text-muted-foreground">
          Calculate your potential savings with Apply AI. Adjust the inputs below to see your custom ROI projection.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Current Metrics</h3>
            
            <div>
              <Label htmlFor="avgSalary">Average Position Salary ($)</Label>
              <Input
                id="avgSalary"
                type="number"
                value={inputs.avgSalary}
                onChange={(e) => handleInputChange("avgSalary", e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="hiresPerYear">Number of Hires per Year</Label>
              <Input
                id="hiresPerYear"
                type="number"
                value={inputs.hiresPerYear}
                onChange={(e) => handleInputChange("hiresPerYear", e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="currentTimeToHire">Current Time-to-Hire (days)</Label>
              <Input
                id="currentTimeToHire"
                type="number"
                value={inputs.currentTimeToHire}
                onChange={(e) => handleInputChange("currentTimeToHire", e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="currentCostPerHire">Current Cost per Hire ($)</Label>
              <Input
                id="currentCostPerHire"
                type="number"
                value={inputs.currentCostPerHire}
                onChange={(e) => handleInputChange("currentCostPerHire", e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="screeningHoursPerApplication">Hours Spent Screening per Application</Label>
              <Input
                id="screeningHoursPerApplication"
                type="number"
                value={inputs.screeningHoursPerApplication}
                onChange={(e) => handleInputChange("screeningHoursPerApplication", e.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Projected Savings with Apply AI</h3>
            
            <div className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-5 w-5 text-primary" />
                <p className="font-semibold text-foreground">Time Savings</p>
              </div>
              <p className="text-3xl font-bold text-primary mb-1">{timeSavings} days</p>
              <p className="text-sm text-muted-foreground">
                New average time-to-hire: <strong className="text-foreground">{newTimeToHire} days</strong> (75% faster)
              </p>
            </div>

            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 rounded-lg border border-green-200 dark:border-green-900/30">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <p className="font-semibold text-foreground">Cost Savings per Hire</p>
              </div>
              <p className="text-3xl font-bold text-green-600 mb-1">${costSavingsPerHire.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">60% reduction in cost per hire</p>
            </div>

            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-900/30">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <p className="font-semibold text-foreground">Annual Cost Savings</p>
              </div>
              <p className="text-3xl font-bold text-blue-600 mb-1">${annualCostSavings.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Based on {inputs.hiresPerYear} hires per year</p>
            </div>

            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="font-semibold text-foreground mb-2">Additional Benefits:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• {screeningTimeSaved.toLocaleString()} hours saved on screening annually</li>
                <li>• 92% interview completion rate (vs. industry avg of 60%)</li>
                <li>• Better candidate quality through AI assessment</li>
                <li>• 24/7 interview availability</li>
              </ul>
            </div>

            <div className="p-6 bg-gradient-to-r from-primary to-primary-hover rounded-lg text-white">
              <p className="text-sm opacity-90 mb-2">Estimated Annual ROI</p>
              <p className="text-4xl font-bold mb-2">${annualROI > 0 ? annualROI.toLocaleString() : 0}</p>
              <Badge className="bg-white text-primary">
                {annualROI > 0 ? `${Math.round((annualROI / (199 * 12)) * 100)}% Return` : "Positive ROI"}
              </Badge>
            </div>

            <Button size="lg" className="w-full" onClick={() => window.location.href = "mailto:sales@aiapply.dev?subject=ROI Calculator - Schedule Demo"}>
              Schedule a Demo to Learn More
            </Button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Disclaimer:</strong> These calculations are estimates based on industry averages and aggregated customer data. 
            Actual savings may vary depending on your specific use case, industry, and implementation. ROI calculations assume Professional plan pricing ($199/month).
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
