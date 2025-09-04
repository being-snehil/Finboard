'use client';

import React, { useMemo, memo, useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { RefreshCw, X, MoreVertical, TrendingUp, Activity, ArrowUp, ArrowDown, Zap } from 'lucide-react';
import { useWidgetStore, Widget } from '@/store/widgetStore';
import { normalizeToRows, getFieldValue } from '@/lib/dataUtils';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
} from 'recharts';

// Custom hook for theme detection
const useTheme = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(
        document.documentElement.classList.contains('dark') || 
        window.matchMedia('(prefers-color-scheme: dark)').matches
      );
    };

    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', checkTheme);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener('change', checkTheme);
    };
  }, []);

  return isDark;
};

// Memoized chart component
const ChartArea = memo(({
  data,
  height = 200,
  isDark,
}: {
  data: { label: string; value: number }[];
  height?: number;
  isDark: boolean;
}) => {
  if (!data || data.length < 2) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 dark:text-gray-500 mb-2">
          <Activity className="h-8 w-8 mx-auto opacity-50" />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">Need at least 2 data points</p>
      </div>
    );
  }

  const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke={isDark ? '#374151' : '#e5e7eb'}
            vertical={false}
            opacity={0.5}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#6B7280' }}
            axisLine={false}
            tickLine={false}
            interval={'preserveStartEnd'}
          />
          <YAxis
            tick={{ fontSize: 11, fill: isDark ? '#9CA3AF' : '#6B7280' }}
            axisLine={false}
            tickLine={false}
            width={40}
            tickFormatter={(value) => {
              if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
              return value.toFixed(0);
            }}
          />
          <Tooltip
            contentStyle={{
              background: isDark ? '#1F2937' : 'white',
              border: 'none',
              borderRadius: 12,
              fontSize: 12,
              boxShadow: isDark 
                ? '0 10px 25px rgba(0,0,0,0.5)' 
                : '0 10px 25px rgba(0,0,0,0.1)',
              color: isDark ? '#F9FAFB' : '#111827',
              padding: '12px',
            }}
            formatter={(value: unknown) => [
              <span key="value" style={{ color: '#10b981', fontWeight: 600 }}>
                {Number(value).toLocaleString()}
              </span>,
              'Value'
            ]}
            labelStyle={{ color: isDark ? '#9CA3AF' : '#6B7280', marginBottom: 4 }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#10b981"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            activeDot={{
              r: 5,
              fill: '#10b981',
              stroke: isDark ? '#1F2937' : '#fff',
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

ChartArea.displayName = 'ChartArea';

// Memoized stats component
const ChartStats = memo(({ 
  currentValue, 
  changePercent, 
  isPositive,
  dataPoints 
}: { 
  currentValue: number; 
  changePercent: number; 
  isPositive: boolean;
  dataPoints: number;
}) => (
  <div className="grid grid-cols-3 gap-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/50 rounded-xl mb-4">
    <div className="text-center">
      <div className="text-2xl font-bold bg-gradient-to-br from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
        {currentValue >= 1000000 
          ? `${(currentValue / 1000000).toFixed(2)}M`
          : currentValue >= 1000 
          ? `${(currentValue / 1000).toFixed(1)}K`
          : currentValue.toLocaleString()
        }
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Current Value</div>
    </div>
    
    <div className="text-center border-x border-gray-200 dark:border-gray-600">
      <div className={`text-2xl font-bold flex items-center justify-center gap-1 ${
        isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
      }`}>
        {isPositive ? (
          <ArrowUp className="h-4 w-4" />
        ) : (
          <ArrowDown className="h-4 w-4" />
        )}
        {Math.abs(changePercent).toFixed(1)}%
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Change</div>
    </div>
    
    <div className="text-center">
      <div className="text-2xl font-bold text-gray-900 dark:text-white">
        {dataPoints}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Data Points</div>
    </div>
  </div>
));

ChartStats.displayName = 'ChartStats';

export function ChartWidget({ widget }: { widget: Widget }) {
  const { removeWidget, refreshWidget } = useWidgetStore();
  const isDark = useTheme();

  // Process chart data with memoization
  const { chartData, stats } = useMemo(() => {
    const rows = normalizeToRows(widget.data).slice(0, 20); // Increased to 20 for better visualization
    
    const data = rows.map((item, index) => {
      const numericField = widget.selectedFields.find((field: string) => {
        const value = getFieldValue(item, field);
        return typeof value === 'number';
      });

      const labelField = widget.selectedFields.find((field: string) => {
        const value = getFieldValue(item, field);
        return typeof value === 'string';
      });

      const value = numericField ? getFieldValue(item, numericField) : Math.random() * 100;
      const label = labelField ? getFieldValue(item, labelField) : `Item ${index + 1}`;
      
      return {
        label: String(label).slice(0, 10), // Shortened for better display
        value: Number(value) || 0,
      };
    });

    const currentValue = data[data.length - 1]?.value || 0;
    const previousValue = data[data.length - 2]?.value || 0;
    const changePercent = previousValue ? ((currentValue - previousValue) / previousValue * 100) : 0;
    const isPositive = changePercent >= 0;

    // Calculate additional stats
    const average = data.reduce((sum, item) => sum + item.value, 0) / data.length;
    const max = Math.max(...data.map(item => item.value));
    const min = Math.min(...data.map(item => item.value));

    return {
      chartData: data,
      stats: {
        currentValue,
        changePercent,
        isPositive,
        average,
        max,
        min,
        dataPoints: data.length
      }
    };
  }, [widget.data, widget.selectedFields]);

  const handleRefresh = useCallback(() => {
    refreshWidget(widget.id);
  }, [widget.id, refreshWidget]);

  const handleRemove = useCallback(() => {
    removeWidget(widget.id);
  }, [widget.id, removeWidget]);

  return (
    <Card className="bg-white dark:bg-gray-800 border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-blue-500/5 dark:from-emerald-500/10 dark:to-blue-500/10 opacity-50" />
      
      {/* Header */}
      <div className="relative p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{widget.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1.5">
                    <div className={`relative ${!widget.error && 'group'}`}>
                      <div className={`w-2 h-2 rounded-full ${
                        widget.error ? 'bg-red-500' : 'bg-emerald-500'
                      }`} />
                      {!widget.error && (
                        <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      )}
                    </div>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                      {widget.error ? 'Connection failed' : 'Live'}
                    </span>
                  </div>
                  {!widget.error && widget.isLoading && (
                    <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                      <Zap className="h-3 w-3" />
                      <span>Updating...</span>
                    </div>
                  )}
                </div>
              </div>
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
              <DropdownMenuItem onClick={handleRefresh} className="text-sm cursor-pointer">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleRemove}
                className="text-sm text-red-600 dark:text-red-400 cursor-pointer"
              >
                <X className="h-4 w-4 mr-2" />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Stats Display */}
        {!widget.error && chartData.length > 0 && (
          <ChartStats 
            currentValue={stats.currentValue}
            changePercent={stats.changePercent}
            isPositive={stats.isPositive}
            dataPoints={stats.dataPoints}
          />
        )}
      </div>

      {/* Chart Content */}
      <div className="relative px-6 pb-6">
        {widget.error ? (
          <div className="py-6">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800/50">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                <X className="h-4 w-4" />
                <p className="text-sm font-medium">{widget.error}</p>
              </div>
            </div>
          </div>
        ) : widget.isLoading && !widget.data ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <div className="h-12 w-12 border-4 border-emerald-200 dark:border-emerald-800 rounded-full" />
                <div className="absolute inset-0 h-12 w-12 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin" />
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">Loading chart data...</span>
            </div>
          </div>
        ) : chartData.length > 1 ? (
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4">
              <ChartArea data={chartData} height={220} isDark={isDark} />
            </div>
            
            {/* Mini Stats */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400">Min</div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  {stats.min.toFixed(0)}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400">Avg</div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  {stats.average.toFixed(0)}
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-3">
                <div className="text-xs text-gray-500 dark:text-gray-400">Max</div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  {stats.max.toFixed(0)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 dark:text-gray-500 mb-2">
              <Activity className="h-8 w-8 mx-auto opacity-50" />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Connect data source to see chart</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative px-6 py-4 bg-gradient-to-t from-gray-50 to-transparent dark:from-gray-900/50 dark:to-transparent border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <RefreshCw className="h-3 w-3" />
            <span>Updates every {widget.refreshInterval}s</span>
          </div>
          <span className="text-gray-400 dark:text-gray-500">
            Last: {new Date(widget.lastUpdated).toLocaleTimeString()}
          </span>
        </div>
      </div>
    </Card>
  );
}