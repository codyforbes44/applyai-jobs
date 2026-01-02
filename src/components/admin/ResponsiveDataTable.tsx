import * as React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import { useDeviceType } from '@/hooks/use-mobile';

export interface DataTableColumn<T> {
  key: keyof T | string;
  header: string;
  /** Priority 1 = always visible, 2 = tablet+, 3 = desktop only */
  priority?: 1 | 2 | 3;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

interface ResponsiveDataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyField: keyof T;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;
  renderActions?: (item: T) => React.ReactNode;
  className?: string;
}

export function ResponsiveDataTable<T extends Record<string, any>>({
  data,
  columns,
  keyField,
  loading = false,
  emptyMessage = 'No data found',
  onRowClick,
  renderActions,
  className,
}: ResponsiveDataTableProps<T>) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';
  const isTablet = deviceType === 'tabletPortrait';
  const [expandedRows, setExpandedRows] = React.useState<Set<string>>(new Set());

  const toggleRow = (key: string) => {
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

  const getValue = (item: T, key: string): any => {
    if (key.includes('.')) {
      return key.split('.').reduce((obj, k) => obj?.[k], item);
    }
    return item[key];
  };

  const renderCellContent = (item: T, column: DataTableColumn<T>) => {
    if (column.render) {
      return column.render(item);
    }
    const value = getValue(item, column.key as string);
    if (value === null || value === undefined) return '-';
    return String(value);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  // Mobile: Card-based layout
  if (isMobile) {
    return (
      <div className={cn('space-y-3', className)}>
        {data.map((item) => {
          const rowKey = String(item[keyField]);
          const isExpanded = expandedRows.has(rowKey);

          return (
            <Card
              key={rowKey}
              className={cn(
                'overflow-hidden transition-shadow',
                onRowClick && 'cursor-pointer hover:shadow-md active:scale-[0.99]'
              )}
            >
              <CardContent className="p-0">
                <div
                  className="p-4"
                  onClick={() => onRowClick?.(item)}
                >
                  {/* Primary visible columns */}
                  <div className="space-y-2">
                    {visibleColumns.map((column, idx) => (
                      <div key={column.key as string} className={cn(
                        idx === 0 ? 'font-medium text-sm' : 'text-sm text-muted-foreground'
                      )}>
                        {idx === 0 ? (
                          renderCellContent(item, column)
                        ) : (
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-muted-foreground">{column.header}</span>
                            <span>{renderCellContent(item, column)}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Actions and expand button */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t">
                    {hiddenColumns.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRow(rowKey);
                        }}
                        className="h-8 px-2 text-xs"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="h-4 w-4 mr-1" />
                            Less
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 mr-1" />
                            More
                          </>
                        )}
                      </Button>
                    )}
                    {renderActions && (
                      <div onClick={(e) => e.stopPropagation()}>
                        {renderActions(item)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && hiddenColumns.length > 0 && (
                  <div className="px-4 pb-4 pt-0 space-y-2 bg-muted/30">
                    {hiddenColumns.map((column) => (
                      <div key={column.key as string} className="flex justify-between items-start text-sm">
                        <span className="text-xs text-muted-foreground flex-shrink-0">{column.header}</span>
                        <span className="text-right ml-2">{renderCellContent(item, column)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  // Tablet/Desktop: Traditional table layout
  return (
    <div className={cn('overflow-x-auto border rounded-lg', className)}>
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/50">
            {visibleColumns.map((column) => (
              <th
                key={column.key as string}
                className={cn(
                  'text-left py-3 px-4 font-medium text-sm',
                  column.className
                )}
              >
                {column.header}
              </th>
            ))}
            {renderActions && (
              <th className="text-right py-3 px-4 font-medium text-sm w-[80px]">Actions</th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const rowKey = String(item[keyField]);
            const isExpanded = expandedRows.has(rowKey);

            return (
              <React.Fragment key={rowKey}>
                <tr
                  className={cn(
                    'border-b last:border-0 hover:bg-muted/30 transition-colors',
                    onRowClick && 'cursor-pointer'
                  )}
                  onClick={() => onRowClick?.(item)}
                >
                  {visibleColumns.map((column) => (
                    <td
                      key={column.key as string}
                      className={cn('py-3 px-4 text-sm', column.className)}
                    >
                      {renderCellContent(item, column)}
                    </td>
                  ))}
                  {renderActions && (
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        {hiddenColumns.length > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleRow(rowKey)}
                            className="h-8 w-8 p-0"
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        {renderActions(item)}
                      </div>
                    </td>
                  )}
                </tr>
                {isExpanded && hiddenColumns.length > 0 && (
                  <tr className="bg-muted/20">
                    <td colSpan={visibleColumns.length + (renderActions ? 1 : 0)} className="py-3 px-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-sm">
                        {hiddenColumns.map((column) => (
                          <div key={column.key as string}>
                            <div className="text-xs text-muted-foreground mb-1">{column.header}</div>
                            <div>{renderCellContent(item, column)}</div>
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
