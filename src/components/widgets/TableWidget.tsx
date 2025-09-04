'use client';

import React, { useState, useMemo, useCallback, useEffect, memo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Search, ArrowUpDown, RefreshCw, X, MoreVertical, ChevronLeft, ChevronRight, 
  Table2, SortAsc, SortDesc, Database, AlertTriangle, ChevronsLeft, ChevronsRight 
} from 'lucide-react';
import { useWidgetStore, Widget } from '@/store/widgetStore';
import { normalizeToRows, getFieldValue, formatValue } from '@/lib/dataUtils';

const sanitizePath = (p: string) => p.replace(/^\$\$\.?/, '');

// Memoize table header to prevent re-renders
const TableHeader = memo(({ 
  fields, 
  sortField, 
  sortDirection, 
  onSort 
}: { 
  fields: string[], 
  sortField: string, 
  sortDirection: 'asc' | 'desc', 
  onSort: (field: string) => void 
}) => (
  <thead>
    <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
      {fields.map((field) => {
        const clean = sanitizePath(field);
        const fieldName = clean.split('.').pop() || clean;
        const isCurrentSort = sortField === field;
        return (
          <th key={field} className="text-left p-4 font-medium">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSort(field)}
              className="font-medium text-xs text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 -ml-2 h-8"
            >
              <span className="capitalize">
                {fieldName.replace(/[_-]/g, ' ')}
              </span>
              {isCurrentSort ? (
                sortDirection === 'asc' ? (
                  <SortAsc className="ml-1 h-3 w-3 text-emerald-600" />
                ) : (
                  <SortDesc className="ml-1 h-3 w-3 text-emerald-600" />
                )
              ) : (
                <ArrowUpDown className="ml-1 h-3 w-3 opacity-30" />
              )}
            </Button>
          </th>
        );
      })}
    </tr>
  </thead>
));

TableHeader.displayName = 'TableHeader';

// Memoize table row to prevent unnecessary re-renders
const TableRow = memo(({ 
  row, 
  fields, 
  rowIndex 
}: { 
  row: any, 
  fields: string[], 
  rowIndex: number 
}) => (
  <tr className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
    {fields.map((field, fieldIndex) => (
      <td key={field} className="p-4">
        <div className={`text-sm ${
          fieldIndex === 0 
            ? 'font-semibold text-gray-900 dark:text-white' 
            : 'text-gray-600 dark:text-gray-300'
        }`}>
          {formatValue(getFieldValue(row, sanitizePath(field)), field)}
        </div>
      </td>
    ))}
  </tr>
));

TableRow.displayName = 'TableRow';

// Memoize pagination component
const Pagination = memo(({
  page,
  totalPages,
  startIndex,
  endIndex,
  totalResults,
  isLimitedData,
  totalOriginalRows,
  onPageChange
}: {
  page: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalResults: number;
  isLimitedData: boolean;
  totalOriginalRows: number;
  onPageChange: (page: number) => void;
}) => {
  const getPageNumbers = useCallback(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
      range.push(i);
    }

    if (page - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (page + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  }, [page, totalPages]);

  return (
    <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/30">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Showing <span className="font-medium text-gray-900 dark:text-white">{startIndex + 1}</span> to{' '}
          <span className="font-medium text-gray-900 dark:text-white">{endIndex}</span>{' '}
          of <span className="font-medium text-gray-900 dark:text-white">{totalResults}</span> results
          {isLimitedData && (
            <span className="text-orange-600 dark:text-orange-400">
              {' '}(limited from {totalOriginalRows.toLocaleString()})
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(1)}
            disabled={page === 1}
            className="bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="hidden sm:flex items-center gap-1">
            {getPageNumbers().map((pageNum, index) => (
              <React.Fragment key={`${pageNum}-${index}`}>
                {pageNum === '...' ? (
                  <span className="px-2 text-gray-500">...</span>
                ) : (
                  <Button
                    variant={page === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange(Number(pageNum))}
                    className={page === pageNum 
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
                      : "bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                    }
                  >
                    {pageNum}
                  </Button>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="sm:hidden text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-700 px-3 py-1 rounded border">
            {page} / {totalPages}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            className="bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(totalPages)}
            disabled={page === totalPages}
            className="bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
});

Pagination.displayName = 'Pagination';

export function TableWidget({ widget }: { widget: Widget }) {
  const { removeWidget, refreshWidget } = useWidgetStore();
  
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Debounced search for better performance
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [search]);

  // Process and limit data efficiently
  const { tableData, isLimitedData, totalOriginalRows } = useMemo(() => {
    const rows = normalizeToRows(widget.data);
    const totalOriginalRows = rows.length;
    const isLimitedData = totalOriginalRows > 1000;
    const limitedRows = rows.slice(0, 1000);
    
    return {
      tableData: limitedRows,
      isLimitedData,
      totalOriginalRows
    };
  }, [widget.data]);

  // Memoize sanitized fields
  const sanitizedFields = useMemo(() => 
    widget.selectedFields.map((field: string) => ({
      original: field,
      sanitized: sanitizePath(field)
    })),
    [widget.selectedFields]
  );

  // Filter and sort with performance optimization
  const processedData = useMemo(() => {
    let filtered = tableData;

    // Search filter - optimized with debounced search
    if (debouncedSearch.trim()) {
      const searchLower = debouncedSearch.toLowerCase();
      filtered = filtered.filter(row => {
        return sanitizedFields.some(({ sanitized }) => {
          const value = getFieldValue(row, sanitized);
          return value != null && String(value).toLowerCase().includes(searchLower);
        });
      });
    }

    // Sort - optimized with stable sort
    if (sortField) {
      const cleanSortField = sanitizePath(sortField);
      filtered = [...filtered].sort((a, b) => {
        const aVal = getFieldValue(a, cleanSortField);
        const bVal = getFieldValue(b, cleanSortField);
        
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return sortDirection === 'asc' ? 1 : -1;
        if (bVal == null) return sortDirection === 'asc' ? -1 : 1;
        
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        }
        
        const aStr = String(aVal);
        const bStr = String(bVal);
        const comparison = aStr.localeCompare(bStr);
        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return filtered;
  }, [tableData, debouncedSearch, sortField, sortDirection, sanitizedFields]);

  // Pagination calculations
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(processedData.length / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, processedData.length);
    const pageData = processedData.slice(startIndex, endIndex);
    
    return { totalPages, startIndex, endIndex, pageData };
  }, [processedData, page, pageSize]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sortField, sortDirection, pageSize]);

  const handleSort = useCallback((field: string) => {
    setSortField(prevField => {
      if (prevField === field) {
        setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
        return field;
      } else {
        setSortDirection('asc');
        return field;
      }
    });
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(Math.max(1, Math.min(newPage, paginationData.totalPages)));
  }, [paginationData.totalPages]);

  const handlePageSizeChange = useCallback((value: string) => {
    setPageSize(Number(value));
  }, []);

  const shouldShowPagination = processedData.length > 0;

  return (
    <div className="col-span-full">
      <Card className="bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-md transition-all duration-200">
        {/* Header */}
        <div className="p-5 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
                  <Table2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{widget.name}</h3>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${widget.error ? 'bg-red-500' : 'bg-emerald-500'} ${!widget.error && 'animate-pulse'}`}></div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {widget.error ? 'Connection failed' : `${processedData.length} rows • Live data`}
                      </span>
                    </div>
                    {isLimitedData && (
                      <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Limited to 1000 rows
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Controls Row */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search table data..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 focus:bg-white dark:focus:bg-gray-800"
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Select value={pageSize.toString()} onValueChange={handlePageSizeChange}>
                    <SelectTrigger className="w-32 bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 rows</SelectItem>
                      <SelectItem value="25">25 rows</SelectItem>
                      <SelectItem value="50">50 rows</SelectItem>
                      <SelectItem value="100">100 rows</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    variant="outline" 
                    size="sm"
                    onClick={() => refreshWidget(widget.id)}
                    disabled={widget.isLoading}
                    className="bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
                  >
                    <RefreshCw className={`h-4 w-4 ${widget.isLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => refreshWidget(widget.id)} className="text-sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => removeWidget(widget.id)}
                  className="text-sm text-red-600 dark:text-red-400"
                >
                  <X className="h-4 w-4 mr-2" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Data Limit Warning */}
          {isLimitedData && (
            <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/50 rounded-lg">
              <div className="flex items-center text-sm text-orange-800 dark:text-orange-200">
                <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>
                  Showing first 1,000 rows of {totalOriginalRows.toLocaleString()} total rows for optimal performance.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Table Content */}
        {widget.error ? (
          <div className="p-5">
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50 text-center">
              <p className="text-red-700 dark:text-red-300 text-sm">{widget.error}</p>
            </div>
          </div>
        ) : widget.isLoading && !widget.data ? (
          <div className="flex justify-center py-12">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span className="text-sm">Loading table data...</span>
            </div>
          </div>
        ) : paginationData.pageData.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <TableHeader 
                  fields={widget.selectedFields}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
                <tbody>
                  {paginationData.pageData.map((row, index) => (
                    <TableRow
                      key={`${paginationData.startIndex + index}-${index}`}
                      row={row}
                      fields={widget.selectedFields}
                      rowIndex={paginationData.startIndex + index}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {shouldShowPagination && (
              <Pagination
                page={page}
                totalPages={paginationData.totalPages}
                startIndex={paginationData.startIndex}
                endIndex={paginationData.endIndex}
                totalResults={processedData.length}
                isLimitedData={isLimitedData}
                totalOriginalRows={totalOriginalRows}
                onPageChange={handlePageChange}
              />
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Database className="h-6 w-6 text-gray-400 dark:text-gray-500" />
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2">No data found</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {search ? 'Try adjusting your search criteria' : 'Connect an API to see table data'}
            </p>
            {search && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setSearch('')}
                className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              >
                Clear search
              </Button>
            )}
          </div>
        )}

        {/* Footer */}
        

        {/* Footer */}
        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Updated {new Date(widget.lastUpdated).toLocaleTimeString()}</span>
            <span>Every {widget.refreshInterval}s</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
