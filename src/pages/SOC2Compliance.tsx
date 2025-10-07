import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import SOC2ComplianceDashboard from "@/components/admin/SOC2ComplianceDashboard";
import { usePageAuth } from "@/hooks/usePageAuth";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

const SOC2Compliance = () => {
  const { loading, isAuthorized } = usePageAuth({ 
    requireAuth: true, 
    allowedRoles: ['admin'] 
  });

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  if (!isAuthorized) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You need admin privileges to access this page.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO 
        title="SOC2 Compliance - AI Apply" 
        description="SOC2 compliance monitoring and reporting dashboard for security controls and audit management." 
      />
      <div className="container mx-auto py-8 px-4">
        <SOC2ComplianceDashboard />
      </div>
    </Layout>
  );
};

export default SOC2Compliance;
