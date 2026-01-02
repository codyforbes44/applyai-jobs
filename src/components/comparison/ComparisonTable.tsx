import { Check, X, AlertTriangle, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDeviceType } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

type FeatureStatus = 'yes' | 'no' | 'partial' | 'paid';

const FeatureIcon = ({ status }: { status: FeatureStatus }) => {
  switch (status) {
    case 'yes':
      return <Check className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />;
    case 'no':
      return <X className="h-4 w-4 sm:h-5 sm:w-5 text-destructive" />;
    case 'partial':
      return <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />;
    case 'paid':
      return <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />;
  }
};

const StatusBadge = ({ status }: { status: FeatureStatus }) => {
  const variants: Record<FeatureStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    yes: { label: 'Yes', variant: 'default' },
    no: { label: 'No', variant: 'destructive' },
    partial: { label: 'Partial', variant: 'secondary' },
    paid: { label: 'Paid', variant: 'outline' }
  };
  const { label, variant } = variants[status];
  return <Badge variant={variant} className="text-xs">{label}</Badge>;
};

interface FeatureRow {
  name: string;
  traditional: FeatureStatus | string;
  ai: FeatureStatus | string;
  tenstreet: FeatureStatus | string;
  applyai: FeatureStatus | string;
}

const isFeatureStatus = (value: any): value is FeatureStatus => {
  return ['yes', 'no', 'partial', 'paid'].includes(value);
};

interface ComparisonTableSectionProps {
  title: string;
  features: FeatureRow[];
  isMobile: boolean;
}

const ComparisonTableSection = ({ title, features, isMobile }: ComparisonTableSectionProps) => {
  if (isMobile) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {features.map((feature, idx) => (
            <div key={idx} className="border-b last:border-0 pb-4 last:pb-0">
              <div className="font-medium text-sm mb-3">{feature.name}</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span className="text-muted-foreground">Traditional</span>
                  {isFeatureStatus(feature.traditional) ? (
                    <StatusBadge status={feature.traditional} />
                  ) : (
                    <span className="text-muted-foreground">{feature.traditional}</span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span className="text-muted-foreground">AI Tools</span>
                  {isFeatureStatus(feature.ai) ? (
                    <StatusBadge status={feature.ai} />
                  ) : (
                    <span className="text-muted-foreground">{feature.ai}</span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <span className="text-muted-foreground">Tenstreet</span>
                  {isFeatureStatus(feature.tenstreet) ? (
                    <StatusBadge status={feature.tenstreet} />
                  ) : (
                    <span className="text-muted-foreground">{feature.tenstreet}</span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2 bg-primary/10 rounded border border-primary/20">
                  <span className="text-primary font-medium">Apply AI</span>
                  {isFeatureStatus(feature.applyai) ? (
                    <StatusBadge status={feature.applyai} />
                  ) : (
                    <span className="font-medium">{feature.applyai}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 sm:py-4 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Feature</th>
                <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">Traditional ATS</th>
                <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">AI Tools</th>
                <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">Tenstreet</th>
                <th className="text-center py-3 sm:py-4 px-2 font-semibold text-primary text-xs sm:text-sm">Apply AI</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature, idx) => (
                <tr key={idx} className="border-b last:border-0">
                  <td className="py-3 sm:py-4 px-2 sm:px-4 font-medium text-xs sm:text-sm">{feature.name}</td>
                  <td className="py-3 sm:py-4 px-2 text-center">
                    {isFeatureStatus(feature.traditional) ? (
                      <span className="flex justify-center"><FeatureIcon status={feature.traditional} /></span>
                    ) : (
                      <span className="text-xs sm:text-sm text-muted-foreground">{feature.traditional}</span>
                    )}
                  </td>
                  <td className="py-3 sm:py-4 px-2 text-center">
                    {isFeatureStatus(feature.ai) ? (
                      <span className="flex justify-center"><FeatureIcon status={feature.ai} /></span>
                    ) : (
                      <span className="text-xs sm:text-sm text-muted-foreground">{feature.ai}</span>
                    )}
                  </td>
                  <td className="py-3 sm:py-4 px-2 text-center">
                    {isFeatureStatus(feature.tenstreet) ? (
                      <span className="flex justify-center"><FeatureIcon status={feature.tenstreet} /></span>
                    ) : (
                      <span className="text-xs sm:text-sm text-muted-foreground">{feature.tenstreet}</span>
                    )}
                  </td>
                  <td className="py-3 sm:py-4 px-2 text-center bg-primary/5">
                    {isFeatureStatus(feature.applyai) ? (
                      <span className="flex justify-center"><FeatureIcon status={feature.applyai} /></span>
                    ) : (
                      <span className="text-xs sm:text-sm font-medium">{feature.applyai}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

export const ComparisonTable = () => {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  const securityFeatures: FeatureRow[] = [
    { name: 'Multi-Factor Authentication', traditional: 'partial', ai: 'no', tenstreet: 'partial', applyai: 'yes' },
    { name: 'Background Checks', traditional: 'paid', ai: 'no', tenstreet: 'yes', applyai: 'yes' },
    { name: 'ID Verification', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Anti-Deepfake Detection', traditional: 'no', ai: 'no', tenstreet: 'no', applyai: 'yes' },
    { name: 'Knowledge-Based Auth', traditional: 'no', ai: 'no', tenstreet: 'no', applyai: 'yes' },
    { name: 'SOC 2 Type II', traditional: 'partial', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Confirmed Fraud Cases', traditional: 'partial', ai: 'partial', tenstreet: 'partial', applyai: 'yes' },
  ];

  const pricingFeatures: FeatureRow[] = [
    { name: 'Cost Structure', traditional: 'Per-seat annually', ai: 'Per-assessment', tenstreet: 'Per-driver', applyai: 'Per-position' },
    { name: 'Job Seeker Cost', traditional: 'Free', ai: '$30-50', tenstreet: 'Free', applyai: 'Free' },
    { name: 'Minimum Contract', traditional: '12 months', ai: 'Pay-per-use', tenstreet: '12 months', applyai: 'Flexible' },
    { name: 'Security Add-ons', traditional: 'paid', ai: 'paid', tenstreet: 'yes', applyai: 'yes' },
    { name: 'Hidden Fees', traditional: 'partial', ai: 'partial', tenstreet: 'partial', applyai: 'yes' },
  ];

  const aiFeatures: FeatureRow[] = [
    { name: 'Voice AI Interviews', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Natural Language', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Real-Time Analysis', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Multi-Modal AI', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'AI Transparency', traditional: 'partial', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
  ];

  const integrationFeatures: FeatureRow[] = [
    { name: 'ATS Integration', traditional: 'yes', ai: 'no', tenstreet: 'yes', applyai: 'yes' },
    { name: 'Time to First Interview', traditional: '5-7 days', ai: '3-5 days', tenstreet: '3-5 days', applyai: 'Same day' },
    { name: 'Avg. Verification Time', traditional: '7-14 days', ai: '5-10 days', tenstreet: '5-7 days', applyai: '48 hours' },
    { name: 'Setup Time', traditional: '4-8 weeks', ai: '2-4 weeks', tenstreet: '3-6 weeks', applyai: '1-2 weeks' },
  ];

  return (
    <section id="comparison-table" className="py-12 sm:py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">Complete Feature Comparison</h2>
          <p className="text-base sm:text-lg text-muted-foreground">See exactly how Apply AI stacks up against the competition</p>
        </div>

        <div className="space-y-6 sm:space-y-8">
          <ComparisonTableSection title="Security & Fraud Prevention" features={securityFeatures} isMobile={isMobile} />
          <ComparisonTableSection title="AI Capabilities" features={aiFeatures} isMobile={isMobile} />
          <ComparisonTableSection title="Pricing Model" features={pricingFeatures} isMobile={isMobile} />
          <ComparisonTableSection title="Integration & Speed" features={integrationFeatures} isMobile={isMobile} />
        </div>
      </div>
    </section>
  );
};
