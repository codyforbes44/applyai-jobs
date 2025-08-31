import { useState, useEffect } from 'react';
import { ResponsiveContainer, ResponsiveGrid, ResponsiveStack, ResponsiveText } from "@/components/ui/responsive";
import { ResponsiveCard, ResponsiveButton } from "@/components/ui/responsive-components";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Key,
  Users,
  BarChart3,
  Briefcase,
  Zap,
  Calendar,
  FileCheck,
  Cog,
  Shield,
  ArrowRight,
  Link,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Stat {
  title: string;
  value: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  color: string;
}

interface Integration {
  name: string;
  description: string;
  logo: string;
  status: 'connected' | 'disconnected';
}

export function ATSIntegrationDashboard() {
  const [statsData, setStatsData] = useState<Stat[]>([
    { title: 'Active Integrations', value: '3', icon: Link, color: 'bg-green-500/10 text-green-500' },
    { title: 'Total Users', value: '245', icon: Users, color: 'bg-blue-500/10 text-blue-500' },
    { title: 'Jobs Synced', value: '120', icon: Briefcase, color: 'bg-orange-500/10 text-orange-500' },
    { title: 'Applications Processed', value: '876', icon: FileCheck, color: 'bg-purple-500/10 text-purple-500' },
  ]);

  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      name: 'Greenhouse',
      description: 'Streamline your hiring process with Greenhouse integration',
      logo: '/logos/greenhouse.svg',
      status: 'connected',
    },
    {
      name: 'Lever',
      description: 'Manage your talent acquisition with Lever integration',
      logo: '/logos/lever.svg',
      status: 'disconnected',
    },
    {
      name: 'Workable',
      description: 'Optimize your recruitment workflow with Workable integration',
      logo: '/logos/workable.svg',
      status: 'disconnected',
    },
  ]);

  const [connectedSystems, setConnectedSystems] = useState<Integration[]>([
    {
      name: 'Greenhouse',
      description: 'Greenhouse integration is active',
      logo: '/logos/greenhouse.svg',
      status: 'connected',
    },
  ]);

  return (
    <ResponsiveContainer maxWidth="xl" padding="lg">
      <ResponsiveStack direction={{ mobile: 'col' }} gap="lg">
        {/* Header */}
        <div className="space-y-4">
          <ResponsiveText
            as="h1"
            size={{ mobile: '3xl', tabletLandscape: '4xl' }}
            weight="bold"
            className="text-foreground"
          >
            ATS Integration Dashboard
          </ResponsiveText>
          <ResponsiveText
            size={{ mobile: 'lg' }}
            className="text-muted-foreground"
          >
            Connect and manage your Applicant Tracking System integrations
          </ResponsiveText>
        </div>

        {/* Stats Grid */}
        <ResponsiveGrid
          cols={{ mobile: 2, tabletLandscape: 4 }}
          gap="md"
        >
          {statsData.map((stat) => (
            <ResponsiveCard key={stat.title} className="p-4">
              <ResponsiveStack direction={{ mobile: 'col' }} gap="sm">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <stat.icon className="h-4 w-4" />
                  </div>
                </div>
                <div>
                  <ResponsiveText
                    size={{ mobile: '2xl' }}
                    weight="bold"
                    className="text-foreground"
                  >
                    {stat.value}
                  </ResponsiveText>
                  <ResponsiveText
                    size={{ mobile: 'sm' }}
                    className="text-muted-foreground"
                  >
                    {stat.title}
                  </ResponsiveText>
                </div>
              </ResponsiveStack>
            </ResponsiveCard>
          ))}
        </ResponsiveGrid>

        {/* Integration Grid */}
        <div className="space-y-4">
          <ResponsiveText
            as="h2"
            size={{ mobile: 'xl', tabletLandscape: '2xl' }}
            weight="semibold"
            className="text-foreground"
          >
            Available Integrations
          </ResponsiveText>
          
          <ResponsiveGrid
            cols={{ mobile: 1, tabletPortrait: 2, tabletLandscape: 3 }}
            gap="md"
          >
            {integrations.map((integration) => (
              <ResponsiveCard key={integration.name} className="p-4">
                <ResponsiveStack direction={{ mobile: 'col' }} gap="sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img src={integration.logo} alt={integration.name} className="h-8 w-8 rounded-full" />
                      <ResponsiveText
                        size={{ mobile: 'lg' }}
                        weight="medium"
                        className="text-foreground"
                      >
                        {integration.name}
                      </ResponsiveText>
                    </div>
                    {integration.status === 'connected' ? (
                      <Badge variant="outline" className="gap-2">
                        <CheckCircle className="h-3 w-3" />
                        Connected
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Disconnected</Badge>
                    )}
                  </div>
                  <ResponsiveText
                    size={{ mobile: 'sm' }}
                    className="text-muted-foreground"
                  >
                    {integration.description}
                  </ResponsiveText>
                  <ResponsiveButton size={{ mobile: 'sm' }} variant="outline" className="justify-between">
                    <span>{integration.status === 'connected' ? 'Manage' : 'Connect'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </ResponsiveButton>
                </ResponsiveStack>
              </ResponsiveCard>
            ))}
          </ResponsiveGrid>
        </div>

        {/* Connected Systems */}
        <div className="space-y-4">
          <ResponsiveText
            as="h2"
            size={{ mobile: 'xl', tabletLandscape: '2xl' }}
            weight="semibold"
            className="text-foreground"
          >
            Connected Systems
          </ResponsiveText>
          {connectedSystems.length === 0 ? (
            <ResponsiveCard className="p-4">
              <ResponsiveStack direction={{ mobile: 'col' }} gap="sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    <ResponsiveText
                      size={{ mobile: 'lg' }}
                      weight="medium"
                      className="text-foreground"
                    >
                      No systems connected
                    </ResponsiveText>
                  </div>
                </div>
                <ResponsiveText
                  size={{ mobile: 'sm' }}
                  className="text-muted-foreground"
                >
                  Connect your ATS to streamline your workflow
                </ResponsiveText>
              </ResponsiveStack>
            </ResponsiveCard>
          ) : (
            <ResponsiveGrid
              cols={{ mobile: 1, tabletPortrait: 2, tabletLandscape: 3 }}
              gap="md"
            >
              {connectedSystems.map((system) => (
                <ResponsiveCard key={system.name} className="p-4">
                  <ResponsiveStack direction={{ mobile: 'col' }} gap="sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <img src={system.logo} alt={system.name} className="h-8 w-8 rounded-full" />
                        <ResponsiveText
                          size={{ mobile: 'lg' }}
                          weight="medium"
                          className="text-foreground"
                        >
                          {system.name}
                        </ResponsiveText>
                      </div>
                      <Badge variant="outline" className="gap-2">
                        <CheckCircle className="h-3 w-3" />
                        Connected
                      </Badge>
                    </div>
                    <ResponsiveText
                      size={{ mobile: 'sm' }}
                      className="text-muted-foreground"
                    >
                      {system.description}
                    </ResponsiveText>
                    <ResponsiveButton size={{ mobile: 'sm' }} variant="outline" className="justify-between">
                      <span>Manage</span>
                      <ArrowRight className="h-4 w-4" />
                    </ResponsiveButton>
                  </ResponsiveStack>
                </ResponsiveCard>
              ))}
            </ResponsiveGrid>
          )}
        </div>
      </ResponsiveStack>
    </ResponsiveContainer>
  );
}
