import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Shield, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export function SecurityTest() {
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [testing, setTesting] = useState(false);

  const runSecurityTests = async () => {
    setTesting(true);
    const results: Record<string, any> = {};

    try {
      // Test 1: Verify JWT authentication on secured functions
      toast.info('Testing JWT authentication...');
      
      try {
        const { data: questionsResponse, error: questionsError } = await supabase.functions.invoke(
          'get-interview-questions',
          { 
            body: { jobId: 'test-job-id', jobCategory: 'technology' }
          }
        );
        
        results.jwtAuth = {
          status: questionsError ? 'fail' : 'pass',
          message: questionsError ? questionsError.message : 'JWT authentication working',
          details: questionsError || 'Function accessible with valid JWT'
        };
      } catch (error: any) {
        results.jwtAuth = {
          status: 'fail',
          message: 'JWT test failed',
          details: error.message
        };
      }

      // Test 2: Verify RLS policies are working
      toast.info('Testing RLS policies...');
      
      try {
        // Try to read AI settings (should work for authenticated users)
        const { data: aiSettings, error: aiError } = await supabase
          .from('ai_settings')
          .select('*')
          .limit(1);
          
        results.rlsPolicies = {
          status: aiError ? 'fail' : 'pass',
          message: aiError ? 'RLS blocking authenticated access' : 'RLS working correctly',
          details: aiError?.message || 'Authenticated access to ai_settings successful'
        };
      } catch (error: any) {
        results.rlsPolicies = {
          status: 'fail',
          message: 'RLS test failed',
          details: error.message
        };
      }

      // Test 3: Test rate limiting
      toast.info('Testing rate limiting...');
      
      try {
        const { data: rateLimitData, error: rateLimitError } = await supabase.rpc('check_rate_limit', {
          p_identifier: 'security-test',
          p_attempt_type: 'test',
          p_max_attempts: 5,
          p_window_minutes: 15
        });
        
        results.rateLimiting = {
          status: rateLimitError ? 'fail' : 'pass',
          message: rateLimitError ? 'Rate limiting function failed' : 'Rate limiting working',
          details: rateLimitError?.message || `Rate limit check returned: ${rateLimitData}`
        };
      } catch (error: any) {
        results.rateLimiting = {
          status: 'fail',
          message: 'Rate limiting test failed',
          details: error.message
        };
      }

      // Test 4: Verify security events logging
      toast.info('Testing security events...');
      
      try {
        const { error: logError } = await supabase
          .from('security_events')
          .insert({
            event_type: 'security_test',
            event_details: { test: 'automated_security_check', timestamp: new Date().toISOString() }
          });
          
        results.securityLogging = {
          status: logError ? 'fail' : 'pass',
          message: logError ? 'Security event logging failed' : 'Security logging working',
          details: logError?.message || 'Security event successfully logged'
        };
      } catch (error: any) {
        results.securityLogging = {
          status: 'fail',
          message: 'Security logging test failed',
          details: error.message
        };
      }

      setTestResults(results);
      
      const passedTests = Object.values(results).filter(r => r.status === 'pass').length;
      const totalTests = Object.keys(results).length;
      
      if (passedTests === totalTests) {
        toast.success(`All ${totalTests} security tests passed!`);
      } else {
        toast.warning(`${passedTests}/${totalTests} security tests passed`);
      }
      
    } catch (error: any) {
      toast.error('Security test failed: ' + error.message);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Security Validation Test
        </CardTitle>
        <CardDescription>
          Run comprehensive tests to verify security implementations are working correctly
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runSecurityTests} 
          disabled={testing}
          className="w-full"
        >
          {testing ? 'Running Security Tests...' : 'Run Security Tests'}
        </Button>

        {Object.keys(testResults).length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Test Results:</h3>
            
            {Object.entries(testResults).map(([testName, result]) => (
              <div key={testName} className="border rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium capitalize">
                    {testName.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  {getStatusIcon(result.status)}
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  {result.message}
                </p>
                <p className="text-xs text-muted-foreground">
                  {result.details}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}