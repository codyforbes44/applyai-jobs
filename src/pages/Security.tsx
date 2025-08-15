import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import SecurityExplanation from "@/components/onboarding/SecurityExplanation";

const Security = () => {
  return (
    <Layout>
      <SEO 
        title="Security & Privacy - AI Apply" 
        description="Learn how AI Apply protects your data with enterprise-grade security." 
      />
      <SecurityExplanation />
    </Layout>
  );
};

export default Security;