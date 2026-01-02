import * as React from "react";
import { cn } from "@/lib/utils";
import { useDeviceType } from "@/hooks/use-mobile";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronUp } from "lucide-react";

export interface ColumnDef<T> {
  key: keyof T | string;
  header: string;
  /** Priority: 1 = always visible, 2 = tablet+, 3 = desktop only */
  priority?: 1 | 2 | 3;
  /** Render function for custom cell content */
  render?: (value: any, row: T) => React.ReactNode;
  /** CSS classes for the cell */
  className?: string;
  /** Whether this column is the primary identifier (shown prominently on mobile) */
  primary?: boolean;
}

interface ResponsiveTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyField: keyof T;
  className?: string;
  /** Render function for mobile card actions */
  renderMobileActions?: (row: T) => React.ReactNode;
  /** Empty state content */
  emptyState?: React.ReactNode;
  /** Enable expandable rows on mobile */
  expandable?: boolean;
}

export function ResponsiveTable<T extends Record<string, any>>({
  data,
  columns,
  keyField,
  className,
  renderMobileActions,
  emptyState,
  expandable = true,
}: ResponsiveTableProps<T>) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';
  const isTablet = deviceType === 'tabletPortrait';
  const [expandedRows, setExpandedRows] = React.useState<Set<string | number>>(new Set());

  const toggleRow = (key: string | number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Filter columns based on device type and priority
  const visibleColumns = columns.filter(col => {
    const priority = col.priority || 1;
    if (isMobile) return priority === 1;
    if (isTablet) return priority <= 2;
    return true;
  });

  const hiddenColumns = columns.filter(col => {
    const priority = col.priority || 1;
    if (isMobile) return priority > 1;
    if (isTablet) return priority > 2;
    return false;
  });

  const getCellValue = (row: T, col: ColumnDef<T>) => {
    const key = col.key as string;
    const value = key.includes('.') 
      ? key.split('.').reduce((obj, k) => obj?.[k], row as any)
      : row[key as keyof T];
    
    if (col.render) {
      return col.render(value, row);
    }
    return value;
  };

  if (data.length === 0 && emptyState) {
    return <div className={className}>{emptyState}</div>;
  }

  // Mobile: Card-based layout
  if (isMobile) {
    return (
      <div className={cn("space-y-3", className)}>
        {data.map((row) => {
          const rowKey = row[keyField];
          const isExpanded = expandedRows.has(rowKey);
          const primaryCol = columns.find(c => c.primary);

          return (
            <Card 
              key={rowKey}
              className={cn(
                "overflow-hidden transition-all",
                expandable && hiddenColumns.length > 0 && "cursor-pointer"
              )}
              onClick={() => expandable && hiddenColumns.length > 0 && toggleRow(rowKey)}
            >
              <CardContent className="p-4">
                {/* Primary content */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {primaryCol && (
                      <div className="font-semibold text-base truncate mb-1">
                        {getCellValue(row, primaryCol)}
                      </div>
                    )}
                    <div className="space-y-1">
                      {visibleColumns
                        .filter(col => !col.primary)
                        .map(col => (
                          <div key={col.key as string} className="flex items-center gap-2 text-sm">
                            <span className="text-muted-foreground shrink-0">{col.header}:</span>
                            <span className="truncate">{getCellValue(row, col)}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                  
                  {/* Expand indicator */}
                  {expandable && hiddenColumns.length > 0 && (
                    <div className="shrink-0 text-muted-foreground">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  )}
                </div>

                {/* Expanded content */}
                {isExpanded && hiddenColumns.length > 0 && (
                  <div className="mt-4 pt-4 border-t space-y-2">
                    {hiddenColumns.map(col => (
                      <div key={col.key as string} className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground shrink-0">{col.header}:</span>
                        <span>{getCellValue(row, col)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                {renderMobileActions && (
                  <div 
                    className="mt-4 pt-4 border-t"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderMobileActions(row)}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  // Tablet/Desktop: Traditional table
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full">
        <thead>
          <tr className="border-b">
            {visibleColumns.map(col => (
              <th 
                key={col.key as string}
                className={cn(
                  "text-left py-3 px-3 font-semibold text-sm",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr 
              key={row[keyField]}
              className="border-b last:border-0 hover:bg-muted/50 transition-colors"
            >
              {visibleColumns.map(col => (
                <td 
                  key={col.key as string}
                  className={cn(
                    "py-3 px-3 text-sm",
                    col.className
                  )}
                >
                  {getCellValue(row, col)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Export a simpler mobile-first comparison table for feature comparisons
interface ComparisonColumn {
  key: string;
  header: string;
  headerClassName?: string;
}

interface ComparisonTableProps {
  columns: ComparisonColumn[];
  rows: Array<{
    feature: string;
    values: Record<string, React.ReactNode>;
  }>;
  className?: string;
  highlightColumn?: string;
}

export function ResponsiveComparisonTable({
  columns,
  rows,
  className,
  highlightColumn,
}: ComparisonTableProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  if (isMobile) {
    // Mobile: Accordion-style with feature as header
    return (
      <div className={cn("space-y-4", className)}>
        {rows.map((row, idx) => (
          <Card key={idx} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="font-medium text-sm mb-3">{row.feature}</div>
              <div className="grid grid-cols-2 gap-2">
                {columns.map(col => (
                  <div 
                    key={col.key}
                    className={cn(
                      "p-2 rounded text-center text-xs",
                      highlightColumn === col.key 
                        ? "bg-primary/10 border border-primary/20" 
                        : "bg-muted/50"
                    )}
                  >
                    <div className="text-muted-foreground mb-1">{col.header}</div>
                    <div className={cn(
                      highlightColumn === col.key && "font-medium"
                    )}>
                      {row.values[col.key]}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Desktop: Traditional table with sticky first column
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-4 px-3 font-semibold sticky left-0 bg-background">
              Feature
            </th>
            {columns.map(col => (
              <th 
                key={col.key}
                className={cn(
                  "text-center py-4 px-3 font-semibold",
                  highlightColumn === col.key && "text-primary",
                  col.headerClassName
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
              <td className="py-4 px-3 font-medium sticky left-0 bg-background">
                {row.feature}
              </td>
              {columns.map(col => (
                <td 
                  key={col.key}
                  className={cn(
                    "py-4 px-3 text-center",
                    highlightColumn === col.key && "bg-primary/5"
                  )}
                >
                  {row.values[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
