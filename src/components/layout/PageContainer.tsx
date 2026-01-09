import { ReactNode } from 'react';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { usePageAuth } from '@/hooks/usePageAuth';
import { type AppRole } from '@/types/common';
import { Card, CardContent } from '@/components/ui/card';
import { ResponsiveContainer } from '@/components/ui/responsive';
import { Skeleton } from '@/components/ui/skeleton';

interface PageContainerProps {
  children: ReactNode;
  title: string;
  description: string;
  requireAuth?: boolean;
  allowedRoles?: AppRole[];
  loading?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | '7xl' | 'full';
  centered?: boolean;
  className?: string;
}

export default function PageContainer({
  children,
  title,
  description,
  requireAuth = false,
  allowedRoles,
  loading = false,
  maxWidth = '7xl',
  centered = false,
  className = ''
}: PageContainerProps) {
  const { loading: authLoading, isAuthorized } = usePageAuth({
    requireAuth,
    allowedRoles
  });

  // Map PageContainer maxWidth to ResponsiveContainer maxWidth
  const getResponsiveMaxWidth = (width: typeof maxWidth): 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full' => {
    const mapping = {
      sm: 'sm' as const,
      md: 'md' as const, 
      lg: 'lg' as const,
      xl: 'xl' as const,
      '2xl': '2xl' as const,
      '4xl': '2xl' as const,
      '6xl': '3xl' as const,
      '7xl': '3xl' as const,
      full: 'full' as const
    };
    return mapping[width];
  };

  // Loading state with skeleton
  if (authLoading || loading) {
    return (
      <Layout>
        <SEO title={title} description={description} />
        <ResponsiveContainer maxWidth={getResponsiveMaxWidth(maxWidth)} padding="md" className="py-6 sm:py-8">
          <div className="space-y-6">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </ResponsiveContainer>
      </Layout>
    );
  }

  // Not authorized
  if (requireAuth && !isAuthorized) {
    return null; // usePageAuth handles redirect
  }

  return (
    <Layout>
      <SEO title={title} description={description} />
      <ResponsiveContainer 
        maxWidth={getResponsiveMaxWidth(maxWidth)} 
        padding="md" 
        className={`py-6 sm:py-8 ${centered ? 'min-h-[60vh] flex items-center justify-center' : ''} ${className}`}
      >
        {children}
      </ResponsiveContainer>
    </Layout>
  );
}