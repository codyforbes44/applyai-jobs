/**
 * WEEK 4: Cookie Consent Banner
 * GDPR and CCPA compliant cookie consent
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { analyticsService } from '@/utils/analyticsService';
import { Shield, Cookie, X } from 'lucide-react';

export const CookieConsentBanner = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true, // Always required
    analytics: false,
    marketing: false
  });

  useEffect(() => {
    // Check if user has already given consent
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) {
      // Show banner after a short delay
      setTimeout(() => setIsVisible(true), 1000);
    }
  }, []);

  const handleAcceptAll = async () => {
    const allConsent = {
      necessary: true,
      analytics: true,
      marketing: true
    };
    
    await analyticsService.updateConsent(allConsent);
    setIsVisible(false);
  };

  const handleAcceptNecessary = async () => {
    const necessaryOnly = {
      necessary: true,
      analytics: false,
      marketing: false
    };
    
    await analyticsService.updateConsent(necessaryOnly);
    setIsVisible(false);
  };

  const handleSavePreferences = async () => {
    await analyticsService.updateConsent(preferences);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center p-4">
      <Card className="w-full max-w-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Cookie className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-semibold">Cookie Preferences</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleAcceptNecessary}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-muted-foreground mb-4">
          We use cookies to enhance your experience, analyze site traffic, and provide personalized content. 
          You can choose which cookies to accept.
        </p>

        {!showDetails ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
              <div className="flex-1">
                <p className="font-medium">Necessary Cookies</p>
                <p className="text-sm text-muted-foreground">
                  Required for the website to function properly
                </p>
              </div>
              <Checkbox checked disabled />
            </div>

            <Button
              variant="link"
              onClick={() => setShowDetails(true)}
              className="p-0 h-auto"
            >
              Customize preferences
            </Button>
          </div>
        ) : (
          <div className="space-y-3 mb-4">
            <div className="flex items-start gap-2 p-3 bg-muted rounded-lg">
              <Shield className="h-5 w-5 text-primary mt-1" />
              <div className="flex-1">
                <p className="font-medium">Necessary Cookies (Required)</p>
                <p className="text-sm text-muted-foreground">
                  Essential for authentication, security, and basic functionality
                </p>
              </div>
              <Checkbox checked disabled />
            </div>

            <div className="flex items-start gap-2 p-3 border rounded-lg">
              <div className="flex-1">
                <p className="font-medium">Analytics Cookies</p>
                <p className="text-sm text-muted-foreground">
                  Help us understand how you use our site to improve your experience
                </p>
              </div>
              <Checkbox
                checked={preferences.analytics}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, analytics: checked as boolean })
                }
              />
            </div>

            <div className="flex items-start gap-2 p-3 border rounded-lg">
              <div className="flex-1">
                <p className="font-medium">Marketing Cookies</p>
                <p className="text-sm text-muted-foreground">
                  Used to show you relevant advertisements and measure campaign effectiveness
                </p>
              </div>
              <Checkbox
                checked={preferences.marketing}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, marketing: checked as boolean })
                }
              />
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <Button onClick={handleAcceptAll} className="flex-1">
            Accept All Cookies
          </Button>
          {showDetails ? (
            <Button onClick={handleSavePreferences} variant="outline" className="flex-1">
              Save Preferences
            </Button>
          ) : (
            <Button onClick={handleAcceptNecessary} variant="outline" className="flex-1">
              Necessary Only
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          By using our website, you agree to our use of cookies as described in our{' '}
          <a href="/privacy" className="underline hover:text-primary">
            Privacy Policy
          </a>
          . You can change your preferences at any time in your account settings.
        </p>
      </Card>
    </div>
  );
};
