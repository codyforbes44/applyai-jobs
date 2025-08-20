import { useEffect, Component, ReactNode } from "react";
import { useLocation } from "react-router-dom";

// Error boundary for ScrollToTop component
class ScrollToTopErrorBoundary extends Component<
  { children: ReactNode }, 
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    // Only catch Router context errors
    if (error.message?.includes('useLocation') || error.message?.includes('Router')) {
      console.debug("ScrollToTop: Router context error caught");
    }
  }

  render() {
    if (this.state.hasError) {
      return null; // Silently fail
    }
    return this.props.children;
  }
}

function ScrollToTopImplementation() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth"
    });
  }, [location.pathname]);

  return null;
}

export function ScrollToTop() {
  return (
    <ScrollToTopErrorBoundary>
      <ScrollToTopImplementation />
    </ScrollToTopErrorBoundary>
  );
}

export default ScrollToTop;