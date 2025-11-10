import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { InterviewPage } from "@/components/interview/InterviewPage";
import { useInterview } from "@/hooks/useInterview";

const Interview = () => {
  const navigate = useNavigate();
  const { completeInterview, jobId } = useInterview();

  const handleCompleteInterview = async () => {
    const result = await completeInterview();
    
    setTimeout(() => {
      navigate('/interview-complete', { 
        state: { 
          jobId, 
          completedAt: new Date().toISOString(),
          score: result.score,
          feedback: result.feedback,
          isAnonymous: result.isAnonymous
        }
      });
    }, result.success ? 3000 : 2000);
  };

  return (
    <Layout>
      <SEO 
        title="AI Interview - Apply AI"
        description="Complete your AI-powered interview with real-time questions and instant feedback."
        structuredData={{
          '@type': 'WebPage',
          name: 'AI Interview Session',
          description: 'Real-time AI-powered job interview'
        }}
      />
      <InterviewPage />
    </Layout>
  );
};

export default Interview;