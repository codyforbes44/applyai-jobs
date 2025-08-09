import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface CompanyProfile {
  id: string;
  user_id: string;
  company_name: string;
  description?: string;
  industry?: string;
  company_size?: string;
  website?: string;
  logo_url?: string;
  location?: string;
  founded_year?: number;
  benefits?: string[];
  culture_description?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export function useCompanyProfile() {
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchProfile = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      setProfile(data);
    } catch (err) {
      console.error("Error fetching company profile:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch company profile");
    } finally {
      setLoading(false);
    }
  };

  const deleteProfile = async () => {
    if (!user || !profile) return;

    try {
      const { error: deleteError } = await supabase
        .from("company_profiles")
        .delete()
        .eq("user_id", user.id);

      if (deleteError) throw deleteError;

      setProfile(null);
      return { success: true };
    } catch (err) {
      console.error("Error deleting company profile:", err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : "Failed to delete company profile" 
      };
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  return {
    profile,
    loading,
    error,
    refetch: fetchProfile,
    deleteProfile,
  };
}