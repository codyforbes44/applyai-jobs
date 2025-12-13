import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { createComponentLogger } from '@/utils/logger';

const logger = createComponentLogger('useHiringStats');

interface HiringStats {
  hiredThisMonth: number;
  loading: boolean;
}

export const useHiringStats = (): HiringStats => {
  const [hiredThisMonth, setHiredThisMonth] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHiringStats = async () => {
      try {
        // Get the first day of current month
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfMonth = firstDayOfMonth.toISOString();

        // Count completed interviews this month
        const { count, error } = await supabase
          .from('interviews')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'completed')
          .gte('completed_at', startOfMonth);

        if (error) {
          logger.error('Error fetching hiring stats', { error });
          // Show actual 0 if query fails - no fake fallback
          setHiredThisMonth(0);
        } else {
          // Use actual count only
          setHiredThisMonth(count || 0);
        }
      } catch (error) {
        logger.error('Exception fetching hiring stats', { error });
        // Show actual 0 - no fake fallback
        setHiredThisMonth(0);
      } finally {
        setLoading(false);
      }
    };

    fetchHiringStats();

    // Refresh stats every 5 minutes
    const interval = setInterval(fetchHiringStats, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  return { hiredThisMonth, loading };
};
