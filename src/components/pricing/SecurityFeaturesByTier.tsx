import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X } from "lucide-react";

export const SecurityFeaturesByTier = () => {
  const securityFeatures = [
    {
      feature: "256-bit AES Encryption",
      professional: true,
      premium: true,
      enterprise: true,
    },
    {
      feature: "Multi-Factor Authentication (MFA)",
      professional: true,
      premium: true,
      enterprise: true,
    },
    {
      feature: "GDPR & CCPA Compliance",
      professional: true,
      premium: true,
      enterprise: true,
    },
    {
      feature: "SOC 2 Type II Monitoring",
      professional: true,
      premium: true,
      enterprise: true,
    },
    {
      feature: "Advanced Audit Logging",
      professional: false,
      premium: true,
      enterprise: true,
    },
    {
      feature: "Priority Security Support",
      professional: false,
      premium: true,
      enterprise: true,
    },
    {
      feature: "Single Sign-On (SSO)",
      professional: false,
      premium: false,
      enterprise: true,
    },
    {
      feature: "Custom Security Policies",
      professional: false,
      premium: false,
      enterprise: true,
    },
    {
      feature: "Dedicated Security Manager",
      professional: false,
      premium: false,
      enterprise: true,
    },
    {
      feature: "Custom Compliance Reports",
      professional: false,
      premium: false,
      enterprise: true,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl text-center">Security Features by Plan</CardTitle>
        <p className="text-muted-foreground text-center">
          All plans include enterprise-grade security. Higher tiers add advanced controls.
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold">Security Feature</th>
                <th className="text-center py-3 px-4 font-semibold">Professional</th>
                <th className="text-center py-3 px-4 font-semibold">Premium</th>
                <th className="text-center py-3 px-4 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {securityFeatures.map((item, index) => (
                <tr key={index} className="border-b border-border/50">
                  <td className="py-3 px-4 text-sm">{item.feature}</td>
                  <td className="py-3 px-4 text-center">
                    {item.professional ? (
                      <Check className="h-5 w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {item.premium ? (
                      <Check className="h-5 w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {item.enterprise ? (
                      <Check className="h-5 w-5 text-green-600 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />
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
