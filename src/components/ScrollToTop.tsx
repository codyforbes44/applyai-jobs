import { useEffect, Component, ReactNode } from "react";
import { useLocation } from "react-router-dom";

// Error boundary that catches Router context errors
class RouterErrorBoundary extends Component<
  { children: ReactNode }, 
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    // Check if it's a Router context error
    if (error.message?.includes('useLocation') || error.message?.includes('Router')) {
      return { hasError: true };
    }
    // Re-throw other errors
    throw error;
  }

  componentDidCatch(error: Error) {
    if (error.message?.includes('useLocation') || error.message?.includes('Router')) {
      console.debug("ScrollToTop: Router context error caught, component disabled");
    }
  }

  render() {
    if (this.state.hasError) {
      return null; // Silently fail for Router context errors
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
    <RouterErrorBoundary>
      <ScrollToTopImplementation />
    </RouterErrorBoundary>
  );
}

export default ScrollToTop;