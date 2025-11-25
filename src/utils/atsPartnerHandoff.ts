import { supabase } from '@/integrations/supabase/client';

export interface ATSHandoffData {
  interview_id: string;
  application_id: string;
  job_id: string;
  candidate_data: {
    name: string;
    email: string;
    phone?: string;
  };
  interview_completed_at: string;
  redirect_url?: string;
}

export interface ATSHandoffResponse {
  success: boolean;
  handoff_id: string;
  redirect_url: string;
  message: string;
}

/**
 * Hands off candidate data to ATS partner after interview completion
 * This function calls the edge function webhook to create a handoff record
 * and generate a redirect URL with pre-filled candidate information
 */
export const handoffToATSPartner = async (
  data: ATSHandoffData
): Promise<ATSHandoffResponse> => {
  try {
    const { data: result, error } = await supabase.functions.invoke(
      'ats-partner-webhook',
      {
        body: data
      }
    );

    if (error) {
      console.error('ATS partner handoff failed:', error);
      throw new Error(`Failed to hand off to ATS partner: ${error.message}`);
    }

    return result;
  } catch (error) {
    console.error('Error in handoffToATSPartner:', error);
    throw error;
  }
};

/**
 * Check the status of an ATS handoff
 */
export const getATSHandoffStatus = async (
  handoffId: string
): Promise<any> => {
  try {
    const { data, error } = await supabase
      .from('ats_partner_handoffs')
      .select('*')
      .eq('id', handoffId)
      .single();

    if (error) {
      console.error('Failed to fetch handoff status:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in getATSHandoffStatus:', error);
    throw error;
  }
};
