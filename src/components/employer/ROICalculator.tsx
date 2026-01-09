import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Calculator, TrendingUp, DollarSign, Shield, Users } from "lucide-react";

export const ROICalculator = () => {
  const [inputs, setInputs] = useState({
    avgSalary: 80000,
    hiresPerYear: 20,
    estimatedROIMultiplier: 6,
    isOvertimeEligible: false,
    avgApplicantsFirstWeek: 50,
    suspectedFraudPercentage: 30,
    currentTimeToHire: 45,
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setInputs({ ...inputs, [field]: typeof value === 'string' ? (parseFloat(value) || 0) : value });
  };

  // OCCUPANCY-FOCUSED CALCULATIONS
  const earningsProtected = Math.round(inputs.avgSalary * inputs.estimatedROIMultiplier * inputs.hiresPerYear);
  
  const fraudulentApplicants = Math.round(inputs.avgApplicantsFirstWeek * (inputs.suspectedFraudPercentage / 100));
  const fraudReductionSavings = Math.round(fraudulentApplicants * 2.5 * 52); // $2.50/hr avg screening cost * 52 weeks
  
  const overtimeSavings = inputs.isOvertimeEligible 
    ? Math.round(inputs.avgSalary * 0.15 * inputs.hiresPerYear) // 15% avg overtime reduction
    : 0;
  
  const avgTenureImprovement = 8; // months
  const occupancySavings = Math.round((inputs.avgSalary / 12) * avgTenureImprovement * inputs.hiresPerYear);
  
  const platformCost = 199 * 12; // Professional plan
  const totalROI = earningsProtected + fraudReductionSavings + overtimeSavings + occupancySavings - platformCost;

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <Calculator className="h-8 w-8 text-primary" />
          <CardTitle className="text-3xl">Occupancy ROI Calculator</CardTitle>
        </div>
        <p className="text-muted-foreground">
          Calculate your protected earnings through better hiring and reduced fraud. Focus on retention and occupancy, not just speed.
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Hiring Metrics</h3>
            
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
              <Label htmlFor="estimatedROIMultiplier">Estimated ROI Multiplier per Employee</Label>
              <Input
                id="estimatedROIMultiplier"
                type="number"
                step="0.5"
                value={inputs.estimatedROIMultiplier}
                onChange={(e) => handleInputChange("estimatedROIMultiplier", e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                How many times their salary does each employee generate in value? (Default: 6x)
              </p>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="isOvertimeEligible">Is This Job Eligible for Overtime?</Label>
                <p className="text-xs text-muted-foreground">
                  Better hires reduce overtime liability
                </p>
              </div>
              <Switch
                id="isOvertimeEligible"
                checked={inputs.isOvertimeEligible}
                onCheckedChange={(checked) => handleInputChange("isOvertimeEligible", checked)}
              />
            </div>

            <div>
              <Label htmlFor="avgApplicantsFirstWeek">Average # of Applicants in First Week</Label>
              <Input
                id="avgApplicantsFirstWeek"
                type="number"
                value={inputs.avgApplicantsFirstWeek}
                onChange={(e) => handleInputChange("avgApplicantsFirstWeek", e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="suspectedFraudPercentage">Suspected % of Fraudulent/Automated Applicants</Label>
              <Input
                id="suspectedFraudPercentage"
                type="number"
                min="0"
                max="100"
                value={inputs.suspectedFraudPercentage}
                onChange={(e) => handleInputChange("suspectedFraudPercentage", e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Industry average: 25-35%
              </p>
            </div>
          </div>

          {/* Results Section - OCCUPANCY FOCUSED */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Your Occupancy & Earnings Protection</h3>
            
            <div className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <p className="font-semibold text-foreground">Earnings Protected</p>
              </div>
              <p className="text-3xl font-bold text-primary mb-1">${earningsProtected.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">
                Better hires at {inputs.estimatedROIMultiplier}x ROI multiplier = ${(earningsProtected / inputs.hiresPerYear).toLocaleString()} per employee
              </p>
            </div>

            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-900/30">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-blue-600" />
                <p className="font-semibold text-foreground">Occupancy Benefits</p>
              </div>
              <p className="text-3xl font-bold text-blue-600 mb-1">${occupancySavings.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">
                Better hires stay {avgTenureImprovement} months longer • Reduces rehiring costs
              </p>
            </div>

            <div className="p-4 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-900/10 rounded-lg border border-red-200 dark:border-red-900/30">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-red-600" />
                <p className="font-semibold text-foreground">Fraud Reduction Savings</p>
              </div>
              <p className="text-3xl font-bold text-red-600 mb-1">${fraudReductionSavings.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">
                Blocking {fraudulentApplicants} fraudulent applicants weekly saves screening time
              </p>
            </div>

            {inputs.isOvertimeEligible && (
              <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/10 rounded-lg border border-green-200 dark:border-green-900/30">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <p className="font-semibold text-foreground">Overtime Liability Reduction</p>
                </div>
                <p className="text-3xl font-bold text-green-600 mb-1">${overtimeSavings.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">
                  Better-fit employees reduce overtime by ~15%
                </p>
              </div>
            )}

            <div className="p-4 bg-muted/50 rounded-lg border border-border">
              <p className="font-semibold text-foreground mb-2">Secure Environment Benefits:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• MFA verification reduces identity fraud by 99%</li>
                <li>• Interview friction filters disingenuous applicants</li>
                <li>• Better quality candidates = longer retention</li>
                <li>• Reduced time wasted on fraudulent applications</li>
              </ul>
            </div>

            <div className="p-6 bg-gradient-to-r from-primary to-primary-hover rounded-lg text-white">
              <p className="text-sm opacity-90 mb-2">Total Annual Occupancy ROI</p>
              <p className="text-4xl font-bold mb-2">${totalROI > 0 ? totalROI.toLocaleString() : 0}</p>
              <Badge className="bg-white text-primary">
                {totalROI > 0 ? `${Math.round((totalROI / platformCost) * 100)}x Return` : "Positive ROI"}
              </Badge>
              <p className="text-xs mt-2 opacity-80">
                Focus: Retention & earnings protection, not just hiring speed
              </p>
            </div>

            <Button size="lg" className="w-full min-h-[44px]" onClick={() => window.location.href = "mailto:sales@aiapply.dev?subject=Occupancy ROI - Schedule Demo"}>
              Schedule a Demo to Protect Your Earnings
            </Button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Methodology:</strong> Calculations focus on occupancy (retention) and fraud prevention rather than speed-to-hire. 
            Better hires stay longer, reducing rehiring costs and protecting earnings. Secure environment creates productive friction 
            that filters fraudulent applicants. ROI calculations assume Professional plan pricing ($199/month). 
            Actual results vary by industry and implementation.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
