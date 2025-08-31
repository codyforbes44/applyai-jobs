
import { memo } from 'react';
import { DeviceOptimizedHomePage } from './DeviceOptimizedHomePage';

// Simplified responsive home page that uses the new device-optimized approach
export const ResponsiveHomePage = memo(() => {
  return <DeviceOptimizedHomePage />;
});

ResponsiveHomePage.displayName = 'ResponsiveHomePage';
