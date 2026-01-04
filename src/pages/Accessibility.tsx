/**
 * Accessibility Accommodations Page for Job Seekers
 * Allows authenticated users to request and manage accessibility accommodations
 */

import Layout from "@/components/Layout";
import AccessibilityManager from "@/components/accessibility/AccessibilityManager";
import { ResponsiveContainer, ResponsiveText } from "@/components/ui/responsive";
import { Accessibility as AccessibilityIcon, Shield, Heart } from "lucide-react";

export default function Accessibility() {
  return (
    <Layout>
      <ResponsiveContainer maxWidth="lg" padding="lg" className="py-8 sm:py-12">
        {/* Header Section */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 mb-4 sm:mb-6">
            <AccessibilityIcon className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
          </div>
          
          <ResponsiveText
            as="h1"
            size={{ mobile: '2xl', tabletPortrait: '3xl', desktop: '4xl' }}
            weight="bold"
            className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3 sm:mb-4"
          >
            Accessibility Accommodations
          </ResponsiveText>
          
          <ResponsiveText
            size={{ mobile: 'sm', tabletPortrait: 'base', desktop: 'lg' }}
            className="text-muted-foreground max-w-2xl mx-auto"
          >
            We're committed to providing equal opportunity for all candidates. 
            Request accommodations for interviews and assessments below.
          </ResponsiveText>
        </div>

        {/* Trust Indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 sm:mb-10">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <ResponsiveText weight="semibold" size={{ mobile: 'sm', tabletPortrait: 'base' }}>
                ADA Compliant Process
              </ResponsiveText>
              <ResponsiveText size={{ mobile: 'xs', tabletPortrait: 'sm' }} className="text-muted-foreground">
                All requests are handled in accordance with ADA guidelines
              </ResponsiveText>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
            <Heart className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <ResponsiveText weight="semibold" size={{ mobile: 'sm', tabletPortrait: 'base' }}>
                Confidential & Secure
              </ResponsiveText>
              <ResponsiveText size={{ mobile: 'xs', tabletPortrait: 'sm' }} className="text-muted-foreground">
                Your accommodation information is kept private and secure
              </ResponsiveText>
            </div>
          </div>
        </div>

        {/* Main Content - AccessibilityManager */}
        <AccessibilityManager />
      </ResponsiveContainer>
    </Layout>
  );
}
