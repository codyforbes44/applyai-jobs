import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Clock } from 'lucide-react';

interface ModuleGridProps {
  modules: any[];
  activeModule: string;
  getModuleProgress: (type: string) => number;
  isModuleCompleted: (type: string) => boolean;
  onModuleSelect: (type: string) => void;
}

export const ModuleGrid = ({
  modules,
  activeModule,
  getModuleProgress,
  isModuleCompleted,
  onModuleSelect
}: ModuleGridProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
      {modules.map((module) => {
        const progress = getModuleProgress(module.type);
        const completed = isModuleCompleted(module.type);
        
        return (
          <Card
            key={module.type}
            className={`cursor-pointer transition-all hover:shadow-md animate-fade-in ${
              activeModule === module.type ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => onModuleSelect(module.type)}
          >
            <CardHeader className="text-center pb-2">
              <div className="text-3xl mb-2">{module.icon}</div>
              <h3 className="text-sm font-semibold">{module.title}</h3>
              <div className="flex items-center justify-center gap-1">
                {completed ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <Clock className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-xs text-muted-foreground">
                  {progress}% Complete
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Progress value={progress} className="h-1" />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};