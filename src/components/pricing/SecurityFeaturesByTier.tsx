import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useDeviceType } from "@/hooks/use-mobile";

interface SecurityFeature {
  feature: string;
  professional: boolean;
  premium: boolean;
  enterprise: boolean;
}

export const SecurityFeaturesByTier = () => {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  const securityFeatures: SecurityFeature[] = [
    { feature: "256-bit AES Encryption", professional: true, premium: true, enterprise: true },
    { feature: "Multi-Factor Authentication (MFA)", professional: true, premium: true, enterprise: true },
    { feature: "GDPR & CCPA Compliance", professional: true, premium: true, enterprise: true },
    { feature: "SOC 2 Type II Monitoring", professional: true, premium: true, enterprise: true },
    { feature: "Advanced Audit Logging", professional: false, premium: true, enterprise: true },
    { feature: "Priority Security Support", professional: false, premium: true, enterprise: true },
    { feature: "Single Sign-On (SSO)", professional: false, premium: false, enterprise: true },
    { feature: "Custom Security Policies", professional: false, premium: false, enterprise: true },
    { feature: "Dedicated Security Manager", professional: false, premium: false, enterprise: true },
    { feature: "Custom Compliance Reports", professional: false, premium: false, enterprise: true },
  ];

  const getBadge = (value: boolean) => {
    return value 
      ? <Badge variant="default" className="text-xs">Yes</Badge>
      : <Badge variant="outline" className="text-xs text-muted-foreground">No</Badge>;
  };

  // Mobile: Card-based stacked layout
  if (isMobile) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg text-center">Security Features by Plan</CardTitle>
          <p className="text-muted-foreground text-center text-sm">
            All plans include enterprise-grade security.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {securityFeatures.map((item, index) => (
            <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
              <div className="font-medium text-sm mb-3">{item.feature}</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex flex-col items-center p-2 bg-muted/50 rounded">
                  <span className="text-muted-foreground mb-1">Pro</span>
                  {getBadge(item.professional)}
                </div>
                <div className="flex flex-col items-center p-2 bg-muted/50 rounded">
                  <span className="text-muted-foreground mb-1">Premium</span>
                  {getBadge(item.premium)}
                </div>
                <div className="flex flex-col items-center p-2 bg-primary/10 rounded border border-primary/20">
                  <span className="text-primary font-medium mb-1">Enterprise</span>
                  {getBadge(item.enterprise)}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Tablet/Desktop: Table layout
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl sm:text-2xl text-center">Security Features by Plan</CardTitle>
        <p className="text-muted-foreground text-center text-sm sm:text-base">
          All plans include enterprise-grade security. Higher tiers add advanced controls.
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[400px]">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Security Feature</th>
                <th className="text-center py-3 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Professional</th>
                <th className="text-center py-3 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Premium</th>
                <th className="text-center py-3 px-2 sm:px-4 font-semibold text-xs sm:text-sm">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {securityFeatures.map((item, index) => (
                <tr key={index} className="border-b border-border/50">
                  <td className="py-3 px-2 sm:px-4 text-xs sm:text-sm">{item.feature}</td>
                  <td className="py-3 px-2 sm:px-4 text-center">
                    {item.professional ? (
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/30 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-center">
                    {item.premium ? (
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/30 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-center bg-primary/5">
                    {item.enterprise ? (
                      <Check className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground/30 mx-auto" />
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
