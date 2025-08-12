import { Button } from '@/components/ui/button';
import { Puzzle, Grid3X3, List } from 'lucide-react';

interface IntegrationsHeaderProps {
  viewMode: 'marketplace' | 'dashboard';
  onViewModeChange: (mode: 'marketplace' | 'dashboard') => void;
}

export default function IntegrationsHeader({ viewMode, onViewModeChange }: IntegrationsHeaderProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Puzzle className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Integration Hub</h1>
            <p className="text-muted-foreground">Extend your recruitment workflow with powerful integrations</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'marketplace' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onViewModeChange('marketplace')}
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Marketplace
          </Button>
          <Button
            variant={viewMode === 'dashboard' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onViewModeChange('dashboard')}
          >
            <List className="h-4 w-4 mr-2" />
            My Integrations
          </Button>
        </div>
      </div>
    </div>
  );
}