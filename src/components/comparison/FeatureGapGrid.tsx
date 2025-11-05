import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, DollarSign } from "lucide-react";

export const FeatureGapGrid = () => {
  const features = [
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

  const getIcon = (value: boolean | string) => {
    if (value === true) return <Check className="h-5 w-5 text-primary" />;
    if (value === 'paid') return <DollarSign className="h-5 w-5 text-yellow-500" />;
    return <X className="h-5 w-5 text-muted-foreground" />;
  };

  return (
    <section className="py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What You're Missing Without Apply AI</h2>
          <p className="text-lg text-muted-foreground">Advanced features competitors don't offer</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Advanced Features Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-4 px-2 font-semibold">Advanced Feature</th>
                    <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Traditional ATS</th>
                    <th className="text-center py-4 px-2 font-semibold text-muted-foreground">AI Tools</th>
                    <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Tenstreet</th>
                    <th className="text-center py-4 px-2 font-semibold text-primary">Apply AI</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature, idx) => (
                    <tr key={idx} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-4 px-2 font-medium">{feature.name}</td>
                      <td className="py-4 px-2 text-center">{getIcon(feature.traditional)}</td>
                      <td className="py-4 px-2 text-center">{getIcon(feature.ai)}</td>
                      <td className="py-4 px-2 text-center">{getIcon(feature.tenstreet)}</td>
                      <td className="py-4 px-2 text-center">{getIcon(feature.applyai)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-4xl font-bold text-primary mb-2">12</div>
              <p className="text-sm font-medium">Exclusive Features</p>
              <p className="text-xs text-muted-foreground mt-1">Only available on Apply AI</p>
            </CardContent>
          </Card>
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-4xl font-bold text-primary mb-2">7</div>
              <p className="text-sm font-medium">Security Layers</p>
              <p className="text-xs text-muted-foreground mt-1">vs 3-4 on competitors</p>
            </CardContent>
          </Card>
          <Card className="text-center border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-4xl font-bold text-primary mb-2">0</div>
              <p className="text-sm font-medium">Hidden Fees</p>
              <p className="text-xs text-muted-foreground mt-1">Transparent pricing</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
