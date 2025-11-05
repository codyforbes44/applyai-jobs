import { Check, X, AlertTriangle, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FeatureIcon = ({ status }: { status: 'yes' | 'no' | 'partial' | 'paid' }) => {
  switch (status) {
    case 'yes':
      return <Check className="h-5 w-5 text-primary" />;
    case 'no':
      return <X className="h-5 w-5 text-destructive" />;
    case 'partial':
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    case 'paid':
      return <DollarSign className="h-5 w-5 text-yellow-500" />;
  }
};

export const ComparisonTable = () => {
  const securityFeatures = [
    { name: 'Multi-Factor Authentication', traditional: 'partial', ai: 'no', tenstreet: 'partial', applyai: 'yes' },
    { name: 'Background Checks', traditional: 'paid', ai: 'no', tenstreet: 'yes', applyai: 'yes' },
    { name: 'ID Verification', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Anti-Deepfake Detection', traditional: 'no', ai: 'no', tenstreet: 'no', applyai: 'yes' },
    { name: 'Knowledge-Based Auth', traditional: 'no', ai: 'no', tenstreet: 'no', applyai: 'yes' },
    { name: 'SOC 2 Type II', traditional: 'partial', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Confirmed Fraud Cases', traditional: 'partial', ai: 'partial', tenstreet: 'partial', applyai: 'yes' },
  ];

  const pricingFeatures = [
    { name: 'Cost Structure', traditional: 'Per-seat annually', ai: 'Per-assessment', tenstreet: 'Per-driver', applyai: 'Per-position' },
    { name: 'Job Seeker Cost', traditional: 'Free', ai: '$30-50', tenstreet: 'Free', applyai: 'Free' },
    { name: 'Minimum Contract', traditional: '12 months', ai: 'Pay-per-use', tenstreet: '12 months', applyai: 'Flexible' },
    { name: 'Security Add-ons', traditional: 'paid', ai: 'paid', tenstreet: 'yes', applyai: 'yes' },
    { name: 'Hidden Fees', traditional: 'partial', ai: 'partial', tenstreet: 'partial', applyai: 'yes' },
  ];

  const aiFeatures = [
    { name: 'Voice AI Interviews', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Natural Language', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Real-Time Analysis', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'Multi-Modal AI', traditional: 'no', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
    { name: 'AI Transparency', traditional: 'partial', ai: 'partial', tenstreet: 'no', applyai: 'yes' },
  ];

  const integrationFeatures = [
    { name: 'ATS Integration', traditional: 'yes', ai: 'no', tenstreet: 'yes', applyai: 'yes' },
    { name: 'Time to First Interview', traditional: '5-7 days', ai: '3-5 days', tenstreet: '3-5 days', applyai: 'Same day' },
    { name: 'Avg. Verification Time', traditional: '7-14 days', ai: '5-10 days', tenstreet: '5-7 days', applyai: '48 hours' },
    { name: 'Setup Time', traditional: '4-8 weeks', ai: '2-4 weeks', tenstreet: '3-6 weeks', applyai: '1-2 weeks' },
  ];

  return (
    <section id="comparison-table" className="py-16 px-4 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete Feature Comparison</h2>
          <p className="text-lg text-muted-foreground">See exactly how Apply AI stacks up against the competition</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Security & Fraud Prevention</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-2 font-semibold">Feature</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Traditional ATS</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">AI Tools</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Tenstreet</th>
                      <th className="text-center py-4 px-2 font-semibold text-primary">Apply AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {securityFeatures.map((feature, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-4 px-2 font-medium">{feature.name}</td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.traditional === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.traditional}</span>
                          ) : (
                            <FeatureIcon status={feature.traditional} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.ai === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.ai}</span>
                          ) : (
                            <FeatureIcon status={feature.ai} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.tenstreet === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.tenstreet}</span>
                          ) : (
                            <FeatureIcon status={feature.tenstreet} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.applyai === 'string' ? (
                            <span className="text-sm font-medium">{feature.applyai}</span>
                          ) : (
                            <FeatureIcon status={feature.applyai} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">AI Capabilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-2 font-semibold">Feature</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Traditional ATS</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">AI Tools</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Tenstreet</th>
                      <th className="text-center py-4 px-2 font-semibold text-primary">Apply AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiFeatures.map((feature, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-4 px-2 font-medium">{feature.name}</td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.traditional === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.traditional}</span>
                          ) : (
                            <FeatureIcon status={feature.traditional} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.ai === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.ai}</span>
                          ) : (
                            <FeatureIcon status={feature.ai} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.tenstreet === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.tenstreet}</span>
                          ) : (
                            <FeatureIcon status={feature.tenstreet} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.applyai === 'string' ? (
                            <span className="text-sm font-medium">{feature.applyai}</span>
                          ) : (
                            <FeatureIcon status={feature.applyai} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Pricing Model</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-2 font-semibold">Feature</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Traditional ATS</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">AI Tools</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Tenstreet</th>
                      <th className="text-center py-4 px-2 font-semibold text-primary">Apply AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricingFeatures.map((feature, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-4 px-2 font-medium">{feature.name}</td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.traditional === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.traditional}</span>
                          ) : (
                            <FeatureIcon status={feature.traditional} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.ai === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.ai}</span>
                          ) : (
                            <FeatureIcon status={feature.ai} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.tenstreet === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.tenstreet}</span>
                          ) : (
                            <FeatureIcon status={feature.tenstreet} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.applyai === 'string' ? (
                            <span className="text-sm font-medium">{feature.applyai}</span>
                          ) : (
                            <FeatureIcon status={feature.applyai} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Integration & Speed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-4 px-2 font-semibold">Feature</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Traditional ATS</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">AI Tools</th>
                      <th className="text-center py-4 px-2 font-semibold text-muted-foreground">Tenstreet</th>
                      <th className="text-center py-4 px-2 font-semibold text-primary">Apply AI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {integrationFeatures.map((feature, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-4 px-2 font-medium">{feature.name}</td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.traditional === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.traditional}</span>
                          ) : (
                            <FeatureIcon status={feature.traditional} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.ai === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.ai}</span>
                          ) : (
                            <FeatureIcon status={feature.ai} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.tenstreet === 'string' ? (
                            <span className="text-sm text-muted-foreground">{feature.tenstreet}</span>
                          ) : (
                            <FeatureIcon status={feature.tenstreet} />
                          )}
                        </td>
                        <td className="py-4 px-2 text-center">
                          {typeof feature.applyai === 'string' ? (
                            <span className="text-sm font-medium">{feature.applyai}</span>
                          ) : (
                            <FeatureIcon status={feature.applyai} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};
