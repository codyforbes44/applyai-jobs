import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useDeviceType } from "@/hooks/use-mobile";

interface Feature {
  name: string;
  traditional: boolean | 'paid';
  ai: boolean | 'paid';
  tenstreet: boolean | 'paid';
  applyai: boolean | 'paid';
}

export const FeatureGapGrid = () => {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  const features: Feature[] = [
    { name: 'Real-time voice AI interviews', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Anti-fraud 7-layer verification', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Free for candidates', traditional: true, ai: false, tenstreet: true, applyai: true },
    { name: 'Same-day interview scheduling', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Automated background checks', traditional: 'paid', ai: false, tenstreet: true, applyai: true },
    { name: 'SOC 2 monitoring dashboard', traditional: 'paid', ai: false, tenstreet: false, applyai: true },
    { name: 'Explainable AI decisions', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Candidate fraud protection', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Position-based pricing', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Zero hidden fees', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Multi-modal AI (voice + text + docs)', traditional: false, ai: false, tenstreet: false, applyai: true },
    { name: 'Government ID verification', traditional: false, ai: false, tenstreet: false, applyai: true },
  ];

  const getIcon = (value: boolean | 'paid') => {
    if (value === true) return <Check className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />;
    if (value === 'paid') return <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />;
    return <X className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />;
  };

  const getBadge = (value: boolean | 'paid') => {
    if (value === true) return <Badge variant="default" className="text-xs">Yes</Badge>;
    if (value === 'paid') return <Badge variant="outline" className="text-xs">Paid</Badge>;
    return <Badge variant="destructive" className="text-xs">No</Badge>;
  };

  // Mobile: Card-based layout
  if (isMobile) {
    return (
      <section className="py-12 px-4 bg-muted/30">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-3">What You're Missing Without Apply AI</h2>
            <p className="text-base text-muted-foreground">Advanced features competitors don't offer</p>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Advanced Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {features.map((feature, idx) => (
                <div key={idx} className="border-b last:border-0 pb-4 last:pb-0">
                  <div className="font-medium text-sm mb-3">{feature.name}</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <span className="text-muted-foreground">Traditional</span>
                      {getBadge(feature.traditional)}
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <span className="text-muted-foreground">AI Tools</span>
                      {getBadge(feature.ai)}
                    </div>
                    <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <span className="text-muted-foreground">Tenstreet</span>
                      {getBadge(feature.tenstreet)}
                    </div>
                    <div className="flex items-center justify-between p-2 bg-primary/10 rounded border border-primary/20">
                      <span className="text-primary font-medium">Apply AI</span>
                      {getBadge(feature.applyai)}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <Card className="text-center border-primary/50 bg-primary/5">
              <CardContent className="pt-4 pb-3 px-2">
                <div className="text-2xl sm:text-4xl font-bold text-primary mb-1">12</div>
                <p className="text-xs font-medium">Exclusive Features</p>
              </CardContent>
            </Card>
            <Card className="text-center border-primary/50 bg-primary/5">
              <CardContent className="pt-4 pb-3 px-2">
                <div className="text-2xl sm:text-4xl font-bold text-primary mb-1">7</div>
                <p className="text-xs font-medium">Security Layers</p>
              </CardContent>
            </Card>
            <Card className="text-center border-primary/50 bg-primary/5">
              <CardContent className="pt-4 pb-3 px-2">
                <div className="text-2xl sm:text-4xl font-bold text-primary mb-1">0</div>
                <p className="text-xs font-medium">Hidden Fees</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    );
  }

  // Tablet/Desktop: Table layout
  return (
    <section className="py-12 sm:py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">What You're Missing Without Apply AI</h2>
          <p className="text-base sm:text-lg text-muted-foreground">Advanced features competitors don't offer</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl sm:text-2xl">Advanced Features Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full min-w-[500px]">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 sm:py-4 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Advanced Feature</th>
                    <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">Traditional ATS</th>
                    <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">AI Tools</th>
                    <th className="text-center py-3 sm:py-4 px-2 font-semibold text-muted-foreground text-xs sm:text-sm">Tenstreet</th>
                    <th className="text-center py-3 sm:py-4 px-2 font-semibold text-primary text-xs sm:text-sm">Apply AI</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature, idx) => (
                    <tr key={idx} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-3 sm:py-4 px-2 sm:px-4 font-medium text-xs sm:text-sm">{feature.name}</td>
                      <td className="py-3 sm:py-4 px-2 text-center"><span className="flex justify-center">{getIcon(feature.traditional)}</span></td>
                      <td className="py-3 sm:py-4 px-2 text-center"><span className="flex justify-center">{getIcon(feature.ai)}</span></td>
                      <td className="py-3 sm:py-4 px-2 text-center"><span className="flex justify-center">{getIcon(feature.tenstreet)}</span></td>
                      <td className="py-3 sm:py-4 px-2 text-center bg-primary/5"><span className="flex justify-center">{getIcon(feature.applyai)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 grid sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">12</div>
              <p className="text-sm font-medium">Exclusive Features</p>
              <p className="text-xs text-muted-foreground mt-1">Only available on Apply AI</p>
            </CardContent>
          </Card>
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">7</div>
              <p className="text-sm font-medium">Security Layers</p>
              <p className="text-xs text-muted-foreground mt-1">vs 3-4 on competitors</p>
            </CardContent>
          </Card>
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-3xl sm:text-4xl font-bold text-primary mb-2">0</div>
              <p className="text-sm font-medium">Hidden Fees</p>
              <p className="text-xs text-muted-foreground mt-1">Transparent pricing</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
