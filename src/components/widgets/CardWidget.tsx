'use client';

import React, { useMemo, memo, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { RefreshCw, X, MoreVertical, TrendingUp, TrendingDown, Minus, Activity, Zap, AlertCircle } from 'lucide-react';
import { useWidgetStore, Widget } from '@/store/widgetStore';
import { getFieldValue, formatValue } from '@/lib/dataUtils';

// Memoized loading skeleton
const CardSkeleton = memo(() => (
  <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm animate-pulse">
    <div className="p-5 pb-4">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="w-32 h-5 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
          <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    </div>
    <div className="px-5 pb-5 space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-2">
          <div className="w-20 h-3 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="w-28 h-6 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      ))}
    </div>
  </Card>
));

CardSkeleton.displayName = 'CardSkeleton';

// Memoized header component
const CardHeader = memo(({ 
  widget, 
  onRefresh, 
  onRemove 
}: { 
  widget: Widget; 
  onRefresh: () => void; 
  onRemove: () => void;
}) => (
  <div className="p-5 pb-4 border-b border-gray-100 dark:border-gray-700">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">{widget.name}</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <div className={`w-2 h-2 rounded-full ${widget.error ? 'bg-red-500' : 'bg-emerald-500'}`} />
              {!widget.error && <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />}
            </div>
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {widget.error ? 'Connection failed' : 'Live data'}
            </span>
          </div>
          {widget.isLoading && !widget.error && (
            <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
              <Zap className="h-3 w-3" />
              <span>Updating...</span>
            </div>
          )}
        </div>
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuItem onClick={onRefresh} className="text-sm cursor-pointer">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onRemove}
            className="text-sm text-red-600 dark:text-red-400 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <X className="h-4 w-4 mr-2" />
            Remove
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  </div>
));

CardHeader.displayName = 'CardHeader';

// Memoized metric item
const MetricItem = memo(({ 
  fieldPath, 
  value, 
  index 
}: { 
  fieldPath: string; 
  value: any; 
  index: number;
}) => {
  const formattedValue = useMemo(() => formatValue(value, fieldPath), [value, fieldPath]);
  
  const { numericValue, trend } = useMemo(() => {
    const num = typeof value === 'number' ? value :
      typeof value === 'string' ? parseFloat(value) : 0;
    
    return {
      numericValue: num,
      trend: !isNaN(num) && num !== 0 ? num : null
    };
  }, [value]);

  const fieldName = useMemo(() => {
    const name = fieldPath.split('.').pop() || fieldPath;
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/[_-]/g, ' ')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }, [fieldPath]);

  const getTrendIcon = useCallback((value: number) => {
    if (value > 0) return <TrendingUp className="h-3 w-3" />;
    if (value < 0) return <TrendingDown className="h-3 w-3" />;
    return <Minus className="h-3 w-3" />;
  }, []);

  const getTrendColor = useCallback((value: number) => {
    if (value > 0) return 'text-emerald-600 dark:text-emerald-400';
    if (value < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-500 dark:text-gray-400';
  }, []);

  // Assign colors based on index for visual variety
  const bgColors = [
    'bg-blue-50 dark:bg-blue-900/20',
    'bg-emerald-50 dark:bg-emerald-900/20',
    'bg-purple-50 dark:bg-purple-900/20',
    'bg-amber-50 dark:bg-amber-900/20',
    'bg-rose-50 dark:bg-rose-900/20',
  ];

  const iconColors = [
    'text-blue-600 dark:text-blue-400',
    'text-emerald-600 dark:text-emerald-400',
    'text-purple-600 dark:text-purple-400',
    'text-amber-600 dark:text-amber-400',
    'text-rose-600 dark:text-rose-400',
  ];

  return (
    <div className={`p-4 rounded-xl transition-all hover:scale-[1.02] ${bgColors[index % bgColors.length]}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
            {fieldName}
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white leading-tight truncate">
            {formattedValue}
          </div>
        </div>
        {trend !== null && (
          <div className={`flex items-center gap-1 ${iconColors[index % iconColors.length]}`}>
            {getTrendIcon(trend)}
            <span className="text-xs font-semibold">
              {Math.abs(trend).toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

MetricItem.displayName = 'MetricItem';

// Memoized footer
const CardFooter = memo(({ lastUpdated, refreshInterval }: { lastUpdated: number; refreshInterval: number }) => (
  <div className="px-5 py-3 bg-gradient-to-t from-gray-50 to-transparent dark:from-gray-900/50 dark:to-transparent border-t border-gray-100 dark:border-gray-700">
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
        <RefreshCw className="h-3 w-3" />
        <span>Every {refreshInterval}s</span>
      </div>
      <span className="text-gray-400 dark:text-gray-500">
        {new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  </div>
));

CardFooter.displayName = 'CardFooter';

export const CardWidget = memo(({ widget }: { widget: Widget }) => {
  const { removeWidget, refreshWidget } = useWidgetStore();

  const handleRefresh = useCallback(() => {
    refreshWidget(widget.id);
  }, [widget.id, refreshWidget]);

  const handleRemove = useCallback(() => {
    removeWidget(widget.id);
  }, [widget.id, removeWidget]);

  // Early return for loading state
  if (widget.isLoading && !widget.data) {
    return <CardSkeleton />;
  }

  return (
    <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 dark:from-blue-500/10 dark:to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative">
        <CardHeader widget={widget} onRefresh={handleRefresh} onRemove={handleRemove} />

        {/* Content */}
        <div className="px-5 pb-5">
          {widget.error ? (
            <div className="py-6">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800/50">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-700 dark:text-red-300 text-sm">Connection Error</p>
                    <p className="text-red-600 dark:text-red-400 text-xs mt-1">{widget.error}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : widget.data && widget.selectedFields.length > 0 ? (
            <div className="space-y-3">
              {widget.selectedFields.slice(0, 5).map((fieldPath, index) => {
                const value = getFieldValue(widget.data, fieldPath);
                return value !== undefined && value !== null ? (
                  <MetricItem
                    key={`${fieldPath}-${index}`}
                    fieldPath={fieldPath}
                    value={value}
                    index={index}
                  />
                ) : null;
              })}

              {/* Status indicator */}
              <div className="flex items-center justify-center gap-2 pt-3">
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                <div className="flex items-center gap-1.5 px-3">
                  <Activity className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Real-time
                  </span>
                </div>
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Activity className="h-6 w-6 text-gray-400 dark:text-gray-500" />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">No Data Available</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Connect a data source to display metrics
              </p>
            </div>
          )}
        </div>

        <CardFooter lastUpdated={widget.lastUpdated} refreshInterval={widget.refreshInterval} />
      </div>
    </Card>
  );
});

CardWidget.displayName = 'CardWidget';