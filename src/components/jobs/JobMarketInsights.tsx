import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus, DollarSign, Users, MapPin } from 'lucide-react';
import type { MarketInsights } from '@/types/job';

interface JobMarketInsightsProps {
  insights?: MarketInsights | any;
  size?: 'sm' | 'default' | 'lg';
}

export const JobMarketInsights = ({ insights, size = 'default' }: JobMarketInsightsProps) => {
  if (!insights) {
    return null;
  }

  const getTrendIcon = () => {
    switch (insights.growth_trend) {
      case 'rising':
        return <TrendingUp className="h-4 w-4 text-success" />;
      case 'declining':
        return <TrendingDown className="h-4 w-4 text-destructive" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = () => {
    switch (insights.growth_trend) {
      case 'rising':
        return 'text-success';
      case 'declining':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getDemandLevel = () => {
    if (insights.demand_score >= 8) return { label: 'Very High', color: 'bg-success text-success-foreground' };
    if (insights.demand_score >= 6) return { label: 'High', color: 'bg-primary text-primary-foreground' };
    if (insights.demand_score >= 4) return { label: 'Moderate', color: 'bg-secondary text-secondary-foreground' };
    return { label: 'Low', color: 'bg-muted text-muted-foreground' };
  };

  const demandLevel = getDemandLevel();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size={size}>
          <TrendingUp className="h-4 w-4 mr-2" />
          Market Insights
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96" align="start">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Market Analysis</h4>
            <p className="text-sm text-muted-foreground">
              Real-time insights from industry data and job market trends
            </p>
          </div>

          {/* Demand Score */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">Market Demand</CardTitle>
                <Badge className={demandLevel.color}>{demandLevel.label}</Badge>
              </div>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-2xl font-bold">{insights.demand_score}</span>
                <span className="text-sm text-muted-foreground">/ 10</span>
              </div>
            </CardContent>
          </Card>

          {/* Salary Range */}
          {insights.avg_salary_range && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Average Salary Range
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <p className="text-lg font-semibold">{insights.avg_salary_range}</p>
              </CardContent>
            </Card>
          )}

          {/* Growth Trend */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                {getTrendIcon()}
                Market Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <p className={`text-lg font-semibold capitalize ${getTrendColor()}`}>
                {insights.growth_trend}
              </p>
            </CardContent>
          </Card>

          {/* Skill Requirements Trend */}
          {insights.skill_requirements_trend && insights.skill_requirements_trend.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  Trending Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex flex-wrap gap-2">
                  {insights.skill_requirements_trend.slice(0, 6).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Regional Availability */}
          {insights.regional_availability && insights.regional_availability.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Regional Openings
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="space-y-2">
                  {insights.regional_availability.slice(0, 4).map((region, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">{region.region}</span>
                      <Badge variant="outline">{region.openings} jobs</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <p className="text-xs text-muted-foreground text-center pt-2 border-t">
            Data updated daily from O*NET and labor market statistics
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
};
