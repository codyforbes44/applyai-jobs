import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PlayCircle, Star } from 'lucide-react';

interface ModuleDetailsProps {
  module?: any;
  progress: number;
  onUpdateModule: (type: string) => Promise<void>;
}

export const ModuleDetails = ({ module, progress, onUpdateModule }: ModuleDetailsProps) => {
  if (!module) return null;

  return (
    <Card className="animate-scale-in">
      <CardHeader>
        <CardTitle>{module.title}</CardTitle>
        <p className="text-muted-foreground">{module.description}</p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="questions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="questions">Practice Questions</TabsTrigger>
            <TabsTrigger value="tips">Expert Tips</TabsTrigger>
          </TabsList>
          
          <TabsContent value="questions" className="space-y-4 mt-6">
            <div className="space-y-4">
              {module.content.questions?.map((question: string, index: number) => (
                <Card key={index} className="p-4 hover-scale">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-full">
                      <span className="text-xs font-bold text-primary">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium mb-2">{question}</p>
                      <Button size="sm" variant="outline">
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Practice Answer
                      </Button>
                    </div>
                  </div>
                </Card>
              )) || []}
            </div>
          </TabsContent>
          
          <TabsContent value="tips" className="space-y-4 mt-6">
            <div className="space-y-3">
              {module.content.tips?.map((tip: string, index: number) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg animate-fade-in">
                  <Star className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">{tip}</p>
                </div>
              )) || []}
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 pt-6 border-t">
          <Button 
            onClick={() => onUpdateModule(module.type)}
            className="w-full"
            size="lg"
          >
            {progress === 0 ? 'Start Module' : 'Continue Practice'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};