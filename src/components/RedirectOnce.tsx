import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface RedirectOnceProps {
  to: string;
}

/**
 * Component that redirects only once, preventing infinite redirect loops
 */
export function RedirectOnce({ to }: RedirectOnceProps) {
  const navigate = useNavigate();
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (!hasRedirected.current) {
      hasRedirected.current = true;
      navigate(to, { replace: true });
    }
  }, [navigate, to]);

  return null;
}
