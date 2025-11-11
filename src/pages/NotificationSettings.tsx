import { useEffect } from 'react';
import { Bell, BellOff, Check, Smartphone, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';
import { trackPageView } from '@/utils/analytics';

export default function NotificationSettings() {
  const {
    permission,
    isSupported,
    isSubscribed,
    preferences,
    loading,
    requestPermission,
    subscribe,
    unsubscribe,
    updatePreferences,
    testNotification,
  } = useNotifications();

  useEffect(() => {
    trackPageView('/settings/notifications');
  }, []);

  if (!isSupported) {
    return (
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BellOff className="h-5 w-5" />
              Notifications Not Supported
            </CardTitle>
            <CardDescription>
              Push notifications are not supported in your current browser. Please use a modern browser like Chrome, Firefox, or Safari.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notification Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your push notification preferences and stay updated on important events.
        </p>
      </div>

      {/* Permission Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Push Notifications
          </CardTitle>
          <CardDescription>
            Enable push notifications to receive real-time updates on your device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Permission Status */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Smartphone className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Notification Permission</p>
                <p className="text-sm text-muted-foreground">
                  {permission === 'granted' && 'Granted - You will receive notifications'}
                  {permission === 'denied' && 'Denied - Enable in browser settings'}
                  {permission === 'default' && 'Not requested yet'}
                </p>
              </div>
            </div>
            <Badge
              variant={permission === 'granted' ? 'default' : permission === 'denied' ? 'destructive' : 'secondary'}
            >
              {permission === 'granted' && <Check className="h-3 w-3 mr-1" />}
              {permission}
            </Badge>
          </div>

          {/* Subscription Status */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">Subscription Status</p>
              <p className="text-sm text-muted-foreground">
                {isSubscribed ? 'Active - Receiving notifications' : 'Inactive - Not subscribed'}
              </p>
            </div>
            <Badge variant={isSubscribed ? 'default' : 'secondary'}>
              {isSubscribed ? 'Subscribed' : 'Not Subscribed'}
            </Badge>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            {!isSubscribed ? (
              <>
                {permission === 'default' && (
                  <Button onClick={requestPermission} className="flex-1">
                    <Bell className="h-4 w-4 mr-2" />
                    Request Permission
                  </Button>
                )}
                {permission === 'granted' && (
                  <Button onClick={subscribe} className="flex-1">
                    <Bell className="h-4 w-4 mr-2" />
                    Subscribe to Notifications
                  </Button>
                )}
                {permission === 'denied' && (
                  <Button disabled className="flex-1">
                    <BellOff className="h-4 w-4 mr-2" />
                    Permission Denied
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button onClick={unsubscribe} variant="outline" className="flex-1">
                  <BellOff className="h-4 w-4 mr-2" />
                  Unsubscribe
                </Button>
                <Button onClick={testNotification} variant="secondary" className="flex-1">
                  <TestTube className="h-4 w-4 mr-2" />
                  Send Test
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      {isSubscribed && preferences && (
        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
            <CardDescription>
              Choose which types of notifications you want to receive.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Job Matches */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="job-matches" className="text-base">
                  Job Matches
                </Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when new jobs match your profile and preferences.
                </p>
              </div>
              <Switch
                id="job-matches"
                checked={preferences.job_matches}
                onCheckedChange={(checked) => updatePreferences({ job_matches: checked })}
                disabled={loading}
              />
            </div>

            <Separator />

            {/* Application Updates */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="application-updates" className="text-base">
                  Application Updates
                </Label>
                <p className="text-sm text-muted-foreground">
                  Updates on your job applications and their status changes.
                </p>
              </div>
              <Switch
                id="application-updates"
                checked={preferences.application_updates}
                onCheckedChange={(checked) => updatePreferences({ application_updates: checked })}
                disabled={loading}
              />
            </div>

            <Separator />

            {/* Interview Reminders */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="interview-reminders" className="text-base">
                  Interview Reminders
                </Label>
                <p className="text-sm text-muted-foreground">
                  Reminders about upcoming interviews and important dates.
                </p>
              </div>
              <Switch
                id="interview-reminders"
                checked={preferences.interview_reminders}
                onCheckedChange={(checked) => updatePreferences({ interview_reminders: checked })}
                disabled={loading}
              />
            </div>

            <Separator />

            {/* System Updates */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="system-updates" className="text-base">
                  System Updates
                </Label>
                <p className="text-sm text-muted-foreground">
                  Important system updates, new features, and service announcements.
                </p>
              </div>
              <Switch
                id="system-updates"
                checked={preferences.system_updates}
                onCheckedChange={(checked) => updatePreferences({ system_updates: checked })}
                disabled={loading}
              />
            </div>

            <Separator />

            {/* Marketing */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex-1">
                <Label htmlFor="marketing" className="text-base">
                  Marketing & Tips
                </Label>
                <p className="text-sm text-muted-foreground">
                  Career tips, job search strategies, and promotional offers.
                </p>
              </div>
              <Switch
                id="marketing"
                checked={preferences.marketing}
                onCheckedChange={(checked) => updatePreferences({ marketing: checked })}
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Having Issues?</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong>Not receiving notifications?</strong> Make sure notifications are enabled in your browser settings and that you haven't blocked them for this site.
          </p>
          <p>
            <strong>Want to re-enable after blocking?</strong> Click the lock icon in your browser's address bar and change the notification permission.
          </p>
          <p>
            <strong>Testing notifications:</strong> Use the "Send Test" button to verify that notifications are working correctly on your device.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
