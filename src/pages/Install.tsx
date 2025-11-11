import { useState } from 'react';
import { Download, Zap, Wifi, Bell, Check, Smartphone, Monitor, Apple } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { IOSInstallInstructions } from '@/components/pwa/IOSInstallInstructions';
import { trackEvent } from '@/utils/analytics';
import { Link } from 'react-router-dom';

const Install = () => {
  const {
    isStandalone,
    isInstallable,
    platform,
    promptInstall,
  } = usePWAInstall();

  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  const handleInstall = async () => {
    trackEvent('pwa_install_clicked', { platform, source: 'install_page' });

    if (platform === 'ios') {
      setShowIOSInstructions(true);
    } else {
      await promptInstall();
    }
  };

  const features = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Instant loading with optimized performance',
    },
    {
      icon: Wifi,
      title: 'Works Offline',
      description: 'Access your applications even without internet',
    },
    {
      icon: Bell,
      title: 'Push Notifications',
      description: 'Get instant updates on your applications',
    },
    {
      icon: Smartphone,
      title: 'Native Experience',
      description: 'Feels like a real app on your device',
    },
  ];

  const faqs = [
    {
      question: 'What is a Progressive Web App (PWA)?',
      answer: 'A PWA is a web application that can be installed on your device and works like a native app. It provides offline functionality, push notifications, and faster loading times while still being accessible through your browser.',
    },
    {
      question: 'How much storage does the app use?',
      answer: 'The app uses minimal storage, typically less than 5MB. It caches essential resources to work offline and loads most content dynamically.',
    },
    {
      question: 'Can I uninstall the app?',
      answer: 'Yes! You can uninstall the app just like any other app on your device. On iOS, long-press the icon and select "Remove App". On Android, go to Settings > Apps and uninstall it.',
    },
    {
      question: 'Will I receive updates automatically?',
      answer: 'Yes! The app automatically checks for updates and will prompt you when a new version is available. Updates are seamless and require just a quick refresh.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely! The installed app uses the same security protocols as the website, including HTTPS encryption. Your data is just as secure as using the web version.',
    },
  ];

  if (isStandalone) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="container mx-auto px-4 py-16">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-success text-success-foreground">
                <Check className="h-10 w-10" />
              </div>
            </div>
            <h1 className="mb-4 text-4xl font-bold text-foreground">
              You're All Set!
            </h1>
            <p className="mb-8 text-lg text-muted-foreground">
              Apply AI is already installed on your device. You're using the app version right now!
            </p>
            <Button asChild size="lg">
              <Link to="/jobs">Browse Jobs</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <Download className="h-10 w-10" />
            </div>
          </div>
          
          <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl">
            Install Apply AI
          </h1>
          
          <p className="mb-8 text-lg text-muted-foreground md:text-xl">
            Get instant access to AI-powered job applications. Works offline, loads faster, 
            and feels like a native app.
          </p>

          {isInstallable ? (
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" onClick={handleInstall} className="min-w-[200px]">
                <Download className="mr-2 h-5 w-5" />
                Install Now
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/jobs">Continue in Browser</Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-muted/50 p-6">
              <p className="text-sm text-muted-foreground">
                Installation is currently not available in your browser. 
                Try using Chrome, Edge, or Safari for the best experience.
              </p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/jobs">Continue in Browser</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold text-foreground">
          Why Install?
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index}>
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Installation Instructions */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-foreground">
          How to Install
        </h2>
        <div className="mx-auto max-w-2xl">
          <Tabs defaultValue={platform} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="android">
                <Smartphone className="mr-2 h-4 w-4" />
                Android
              </TabsTrigger>
              <TabsTrigger value="ios">
                <Apple className="mr-2 h-4 w-4" />
                iOS
              </TabsTrigger>
              <TabsTrigger value="desktop">
                <Monitor className="mr-2 h-4 w-4" />
                Desktop
              </TabsTrigger>
            </TabsList>

            <TabsContent value="android" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Android Chrome</CardTitle>
                  <CardDescription>Install directly from the browser</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">1</span>
                    <p className="text-sm text-muted-foreground">Tap the "Install" button above or look for the install banner at the bottom of the page</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">2</span>
                    <p className="text-sm text-muted-foreground">Tap "Install" in the prompt that appears</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">3</span>
                    <p className="text-sm text-muted-foreground">The app will be added to your home screen</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ios" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>iPhone & iPad (Safari)</CardTitle>
                  <CardDescription>Add to home screen manually</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">1</span>
                    <p className="text-sm text-muted-foreground">Tap the Share button at the bottom (or top) of Safari</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">2</span>
                    <p className="text-sm text-muted-foreground">Scroll down and tap "Add to Home Screen"</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">3</span>
                    <p className="text-sm text-muted-foreground">Tap "Add" in the top right corner</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="desktop" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Desktop (Chrome, Edge, Brave)</CardTitle>
                  <CardDescription>Install from the browser</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">1</span>
                    <p className="text-sm text-muted-foreground">Click the install icon in the address bar, or click "Install" button above</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">2</span>
                    <p className="text-sm text-muted-foreground">Click "Install" in the popup</p>
                  </div>
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">3</span>
                    <p className="text-sm text-muted-foreground">The app will open in its own window</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-foreground">
          Frequently Asked Questions
        </h2>
        <div className="mx-auto max-w-2xl">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* iOS Instructions Dialog */}
      <IOSInstallInstructions
        open={showIOSInstructions}
        onOpenChange={setShowIOSInstructions}
      />
    </div>
  );
};

export default Install;
