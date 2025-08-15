import { ReactNode } from 'react';
import Layout from '@/components/Layout';
import { SEO } from '@/components/SEO';
import { usePageAuth } from '@/hooks/usePageAuth';
import { type AppRole } from '@/types/common';
import { Card, CardContent } from '@/components/ui/card';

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

  // Loading state
  if (authLoading || loading) {
    return (
      <Layout>
        <SEO title={title} description={description} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary" />
        </div>
      </Layout>
    );
  }

  // Not authorized
  if (requireAuth && !isAuthorized) {
    return null; // usePageAuth handles redirect
  }

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md', 
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full'
  };

  return (
    <Layout>
      <SEO title={title} description={description} />
      <div className={`${maxWidthClasses[maxWidth]} mx-auto px-4 sm:px-6 lg:px-8 py-8 ${
        centered ? 'min-h-[60vh] flex items-center justify-center' : ''
      } ${className}`}>
        {children}
      </div>
    </Layout>
  );
}