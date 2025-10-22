import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface RedirectOnceProps {
  to: string;
}

/**
 * Component that redirects only once per mount, preventing infinite redirect loops
 */
export function RedirectOnce({ to }: RedirectOnceProps) {
  const navigate = useNavigate();
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    if (!hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      // Use setTimeout to ensure navigation happens after render
      setTimeout(() => {
        navigate(to, { replace: true });
      }, 0);
    }
    // navigate and to should be stable, but we only want this to run once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
