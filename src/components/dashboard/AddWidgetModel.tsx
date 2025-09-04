'use client';

import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CheckCircle, AlertCircle, Plus, X, Search, Sparkles, Zap, Database, 
  BarChart3, Table2, CreditCard, ArrowRight, Globe, Clock, CheckCircle2, ChevronDown
} from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { extractFields } from '@/lib/dataUtils';
import { useWidgetStore } from '@/store/widgetStore';

interface AddWidgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FieldInfo {
  path: string;
  type: string;
  value: unknown;
}

function getUniqueKey(field: FieldInfo, idx: number) {
  return `${field.path}__${field.type}__${idx}`;
}


export function AddWidgetModal({ open, onOpenChange }: AddWidgetModalProps) {
  const { addWidget } = useWidgetStore();
  
  const [widgetName, setWidgetName] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [displayMode, setDisplayMode] = useState<'card' | 'table' | 'chart'>('card');
  
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<{
    success: boolean;
    message: string;
    fields: FieldInfo[];
    rawData?: unknown;
  } | null>(null);
  
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [fieldSearch, setFieldSearch] = useState('');
  const [showArraysOnly, setShowArraysOnly] = useState(false);
  const [currentTab, setCurrentTab] = useState('configure');

  const sampleApis = [
    {
      name: 'Coinbase Exchange',
      url: 'https://api.coinbase.com/v2/exchange-rates?currency=BTC',
      type: 'card',
      description: 'Bitcoin exchange rates',
      icon: '₿',
      color: 'text-orange-400'
    },
    {
      name: 'CoinGecko Crypto',
      url: 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1',
      type: 'table',
      description: 'Top 10 cryptocurrencies',
      icon: '📊',
      color: 'text-purple-400'
    },
    {
      name: 'JSONPlaceholder Users',
      url: 'https://jsonplaceholder.typicode.com/users',
      type: 'table',
      description: 'Sample user data',
      icon: '👥',
      color: 'text-blue-400'
    },
    {
      name: 'Alpha Vantage Stock',
      url: 'https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=IBM&apikey=demo',
      type: 'card',
      description: 'IBM stock quote',
      icon: '📈',
      color: 'text-green-400'
    }
  ];

  const displayModeOptions = {
    card: { icon: CreditCard, label: 'Card' },
    table: { icon: Table2, label: 'Table' },
    chart: { icon: BarChart3, label: 'Chart' }
  };

  const handleTestApi = async () => {
    if (!apiUrl) return;
    
    setIsTestingApi(true);
    setApiTestResult(null);
    
    try {
      const response = await apiClient.fetch({ url: apiUrl });
      const fields = extractFields(response.data);
      
      setApiTestResult({
        success: true,
        message: `Success! Found ${fields.length} fields.`,
        fields: fields.map(field => ({ path: field.path, type: field.type, value: field.value })),
        rawData: response.data
      });
      
      setCurrentTab('fields');
      
    } catch (error) {
      setApiTestResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to connect to API',
        fields: []
      });
    } finally {
      setIsTestingApi(false);
    }
  };

  const toggleFieldSelection = (fieldPath: string) => {
    setSelectedFields(prev => 
      prev.includes(fieldPath) 
        ? prev.filter(f => f !== fieldPath)
        : [...prev, fieldPath]
    );
  };

  const handleSubmit = () => {
    if (!widgetName || !apiUrl || selectedFields.length === 0 || !apiTestResult?.success) return;
    
    addWidget({
      name: widgetName,
      type: displayMode,
      apiUrl: apiUrl,
      selectedFields,
      refreshInterval,
      data: apiTestResult.rawData,
      isLoading: false,
      error: undefined
    });
    
    resetFormAndClose();
  };

  const resetFormAndClose = () => {
    setWidgetName('');
    setApiUrl('');
    setSelectedFields([]);
    setApiTestResult(null);
    setFieldSearch('');
    setCurrentTab('configure');
    onOpenChange(false);
  };

  const filteredFields = useMemo(() => apiTestResult?.fields.filter(field => {
    const matchesSearch = !fieldSearch || field.path.toLowerCase().includes(fieldSearch.toLowerCase());
    const matchesArrayFilter = !showArraysOnly || field.type === 'array';
    return matchesSearch && matchesArrayFilter;
  }) || [], [apiTestResult, fieldSearch, showArraysOnly]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] p-0 gap-0 bg-[#161618] text-gray-200 border-gray-800 flex flex-col">
        <DialogHeader className="px-6 py-4 border-b border-gray-800 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* <div className="p-2 bg-gradient-to-br from-blue-600 to-purple-700 rounded-lg">
                <Sparkles className="h-5 w-5 text-white" />
              </div> */}
              <DialogTitle className="text-xl font-bold text-white">Create New Widget</DialogTitle>
            </div>
            <Button variant="ghost" size="icon" onClick={resetFormAndClose} className="text-gray-500 hover:text-white hover:bg-gray-800 rounded-full">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
          <Tabs value={currentTab} onValueChange={setCurrentTab} className="h-full flex flex-col">
            <TabsList className="mx-6 mt-4 grid w-auto grid-cols-2 p-1 bg-gray-800 rounded-lg border border-gray-700">
              <TabsTrigger value="configure" className="data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-400 flex items-center gap-2">
                <Database className="h-4 w-4" />
                1. Configure
              </TabsTrigger>
              <TabsTrigger value="fields" disabled={!apiTestResult?.success} className="data-[state=active]:bg-gray-700 data-[state=active]:text-white text-gray-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                2. Select Fields ({selectedFields.length})
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800">
              <TabsContent value="configure" className="mt-0 space-y-8">
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="md:col-span-3 space-y-2">
                      <Label htmlFor="widget-name" className="font-medium text-gray-300">Widget Name</Label>
                      <Input
                        id="widget-name"
                        placeholder="e.g., Bitcoin Price"
                        value={widgetName}
                        onChange={(e) => setWidgetName(e.target.value)}
                        className="h-10 bg-gray-900 border-gray-700 focus:border-blue-500"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <Label htmlFor="refresh-interval" className="font-medium text-gray-300">Refresh (seconds)</Label>
                      <Input
                        id="refresh-interval"
                        type="number"
                        value={refreshInterval}
                        onChange={(e) => setRefreshInterval(Number(e.target.value))}
                        min="10" max="3600"
                        className="h-10 bg-gray-900 border-gray-700 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-medium text-gray-300">Display Mode</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {(Object.keys(displayModeOptions) as Array<keyof typeof displayModeOptions>).map((mode) => {
                        const { icon: Icon, label } = displayModeOptions[mode];
                        return (
                          <Button
                            key={mode}
                            variant="outline"
                            onClick={() => setDisplayMode(mode)}
                            className={`h-16 flex flex-col items-center justify-center gap-2 transition-all duration-200
                              ${displayMode === mode 
                                ? 'bg-blue-600/10 border-blue-500 text-blue-300' 
                                : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                              }`}
                          >
                            <Icon className="h-5 w-5" />
                            <span className="text-sm font-semibold">{label}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="api-url" className="font-medium text-gray-300 flex items-center gap-2">
                    <Globe className="h-4 w-4" /> API URL
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="api-url"
                      placeholder="https://api.example.com/data"
                      value={apiUrl}
                      onChange={(e) => setApiUrl(e.target.value)}
                      className="flex-1 h-10 bg-gray-900 border-gray-700 focus:border-blue-500"
                    />
                    <Button onClick={handleTestApi} disabled={!apiUrl || isTestingApi} className="h-10 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold">
                      {isTestingApi ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Zap className="h-4 w-4" />}
                      <span className="ml-2">Test</span>
                    </Button>
                  </div>
                  {apiTestResult && (
                    <div className={`mt-3 p-3 rounded-md border text-sm ${apiTestResult.success ? 'bg-green-900/30 border-green-700 text-green-300' : 'bg-red-900/30 border-red-700 text-red-300'}`}>
                      {apiTestResult.message}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label className="font-medium text-gray-300 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-purple-400" /> Quick Start Templates
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sampleApis.map((api) => (
                      <Card
                        key={api.name}
                        className="p-3 cursor-pointer group transition-all duration-300 bg-gray-900 border border-gray-800 hover:border-blue-600 hover:bg-blue-900/20"
                        onClick={() => { setApiUrl(api.url); setDisplayMode(api.type as any); setWidgetName(api.name); }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`text-2xl ${api.color}`}>{api.icon}</div>
                            <div>
                              <h4 className="font-semibold text-sm text-gray-200">{api.name}</h4>
                              <p className="text-xs text-gray-400">{api.description}</p>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-blue-400 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="fields" className="mt-0 flex flex-col h-full">
                <div className="space-y-3 mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
                    <Input
                      id="field-search"
                      placeholder="Search fields..."
                      value={fieldSearch}
                      onChange={(e) => setFieldSearch(e.target.value)}
                      className="pl-10 h-10 bg-gray-900 border-gray-700 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="arrays-only" checked={showArraysOnly} onCheckedChange={(c) => setShowArraysOnly(!!c)} className="border-gray-600 data-[state=checked]:bg-blue-600" />
                    <Label htmlFor="arrays-only" className="text-sm text-gray-400 cursor-pointer">Show arrays only (for tables/charts)</Label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden">
                  <div className="flex flex-col space-y-3">
                    <h3 className="font-semibold text-white">Available Fields ({filteredFields.length})</h3>
                    <Card className="flex-1 overflow-y-auto border-gray-800 bg-gray-900/50 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800">
                      {filteredFields.length > 0 ? (
                        <div className="divide-y divide-gray-800">
                          {filteredFields.map((field, idx) => (
                            <div
                              key={getUniqueKey(field, idx)}
                              className="flex items-center justify-between p-3 hover:bg-gray-800 cursor-pointer transition-colors"
                              onClick={() => toggleFieldSelection(field.path)}
                            >
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="font-mono text-sm text-blue-400 truncate">{field.path}</div>
                                <div className="text-xs text-gray-500 truncate">{field.type} - e.g., {String(field.value).substring(0, 50)}</div>
                              </div>
                              <Button size="icon" variant="ghost" className={`h-8 w-8 ml-2 rounded-full ${selectedFields.includes(field.path) ? 'text-red-400 hover:bg-red-900/50' : 'text-green-400 hover:bg-green-900/50'}`}>
                                {selectedFields.includes(field.path) ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10 text-gray-500">No fields match your criteria.</div>
                      )}
                    </Card>
                  </div>
                  <div className="flex flex-col space-y-3">
                    <h3 className="font-semibold text-white">Selected Fields ({selectedFields.length})</h3>
                    <Card className="flex-1 overflow-y-auto border-gray-800 bg-gray-900/50 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-800">
                      {selectedFields.length > 0 ? (
                        <div className="p-2 space-y-2">
                          {selectedFields.map((fieldPath) => (
                            <Card key={fieldPath} className="p-2 bg-gray-800 border-gray-700">
                              <div className="flex items-center justify-between">
                                <div className="font-mono text-sm text-blue-300 truncate flex-1">{fieldPath}</div>
                                <Button size="icon" variant="ghost" onClick={() => setSelectedFields(p => p.filter(f => f !== fieldPath))} className="h-6 w-6 p-0 text-red-400 hover:bg-red-900/50 ml-2 rounded-full">
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-10 text-gray-500">Select fields from the left.</div>
                      )}
                    </Card>
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="flex justify-end space-x-3 px-6 py-4 border-t border-gray-800 bg-[#161618] flex-shrink-0">
          <Button variant="outline" onClick={resetFormAndClose} className="px-6 border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!widgetName || !apiUrl || !apiTestResult?.success || selectedFields.length === 0}
            className="bg-gradient-to-r from-blue-600 to-purple-700 text-white font-semibold px-6 disabled:opacity-50"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Widget
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
