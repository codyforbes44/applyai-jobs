import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SecureInterviewSession {
  id: string;
  session_token: string;
  job_id: string;
  application_id: string | null;
  candidate_name: string;
  candidate_email: string;
  candidate_phone: string | null;
  status: string;
  mfa_verified: boolean;
  mfa_verified_at: string | null;
  identity_verified: boolean;
  identity_verified_at: string | null;
  interview_started_at: string | null;
  interview_completed_at: string | null;
  interview_duration_seconds: number | null;
  conversation_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  device_fingerprint: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
  jobs: {
    title: string;
    company: string;
    location: string | null;
  } | null;
}

interface AuditLogEntry {
  id: string;
  session_id: string;
  event_type: string;
  event_details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

interface Statistics {
  total_sessions: number;
  active_sessions: number;
  completed_sessions: number;
  expired_sessions: number;
  pending_mfa: number;
  mfa_verified: number;
  identity_verified: number;
  avg_duration_seconds: number | null;
  success_rate: number;
  failed_mfa: number;
  last_24h_sessions: number;
}

interface Filters {
  status?: string;
  dateRange?: string;
  search?: string;
}

export const useSecureInterviewSessions = () => {
  const [sessions, setSessions] = useState<SecureInterviewSession[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    total_sessions: 0,
    active_sessions: 0,
    completed_sessions: 0,
    expired_sessions: 0,
    pending_mfa: 0,
    mfa_verified: 0,
    identity_verified: 0,
    avg_duration_seconds: null,
    success_rate: 0,
    failed_mfa: 0,
    last_24h_sessions: 0,
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadStatistics = async () => {
    try {
      const { data, error } = await supabase.rpc("get_secure_interview_statistics");

      if (error) throw error;

      if (data) {
        setStatistics(data as unknown as Statistics);
      }
    } catch (error) {
      console.error("Error loading statistics:", error);
      toast({
        title: "Error loading statistics",
        description: "Failed to load interview statistics",
        variant: "destructive",
      });
    }
  };

  const loadSessions = async (filters: Filters = {}) => {
    try {
      setLoading(true);

      let query = supabase
        .from("secure_interview_sessions")
        .select("*")
        .order("created_at", { ascending: false });

      // Apply status filter
      if (filters.status && filters.status !== "all") {
        query = query.eq("status", filters.status);
      }

      // Apply date range filter
      if (filters.dateRange) {
        const now = new Date();
        let startDate: Date;

        switch (filters.dateRange) {
          case "today":
            startDate = new Date(now.setHours(0, 0, 0, 0));
            break;
          case "7days":
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case "30days":
            startDate = new Date(now.setDate(now.getDate() - 30));
            break;
          default:
            startDate = new Date(0);
        }

        query = query.gte("created_at", startDate.toISOString());
      }

      // Apply search filter
      if (filters.search) {
        query = query.or(
          `candidate_name.ilike.%${filters.search}%,candidate_email.ilike.%${filters.search}%`
        );
      }

      const { data: sessionsData, error } = await query;

      if (error) throw error;

      // Fetch job details separately for each session
      const sessionsWithJobs = await Promise.all(
        (sessionsData || []).map(async (session) => {
          const { data: jobData } = await supabase
            .from("jobs")
            .select("title, company, location")
            .eq("id", session.job_id)
            .single();

          return {
            ...session,
            jobs: jobData,
          } as SecureInterviewSession;
        })
      );

      setSessions(sessionsWithJobs);
    } catch (error) {
      console.error("Error loading sessions:", error);
      toast({
        title: "Error loading sessions",
        description: "Failed to load interview sessions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadAuditLogs = async (sessionId: string): Promise<AuditLogEntry[]> => {
    try {
      const { data, error } = await supabase
        .from("secure_interview_audit_log")
        .select("*")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      return (data || []) as unknown as AuditLogEntry[];
    } catch (error) {
      console.error("Error loading audit logs:", error);
      toast({
        title: "Error loading audit logs",
        description: "Failed to load audit logs for this session",
        variant: "destructive",
      });
      return [];
    }
  };

  const cancelSession = async (sessionId: string) => {
    try {
      const { error } = await supabase
        .from("secure_interview_sessions")
        .update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", sessionId);

      if (error) throw error;

      toast({
        title: "Session cancelled",
        description: "Interview session has been cancelled successfully",
      });

      // Reload sessions to reflect the change
      await loadSessions();
      await loadStatistics();
    } catch (error) {
      console.error("Error cancelling session:", error);
      toast({
        title: "Error cancelling session",
        description: "Failed to cancel the interview session",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadSessions();
    loadStatistics();
  }, []);

  return {
    sessions,
    statistics,
    loading,
    loadSessions,
    loadAuditLogs,
    loadStatistics,
    cancelSession,
  };
};
