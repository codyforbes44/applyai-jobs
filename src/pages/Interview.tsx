import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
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
          feedback: result.feedback
        }
      });
    }, result.success ? 3000 : 2000);
  };

  return (
    <Layout>
      <InterviewPage />
    </Layout>
  );
};

export default Interview;