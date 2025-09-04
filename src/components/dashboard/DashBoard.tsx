'use client';

import React, { useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, TrendingUp, BarChart3, Activity, Eye, RefreshCw, Grid3X3, Github, Sparkles, Zap, Layers, ArrowUpRight, Calendar } from 'lucide-react';
import { useWidgetStore, Widget } from '@/store/widgetStore';
import { CardWidget } from '@/components/widgets/CardWidget';
import { TableWidget } from '@/components/widgets/TableWidget';
import { ChartWidget } from '@/components/widgets/ChartWidget';
import { AddWidgetModal } from './AddWidgetModel';
import { ModeToggle } from '../ui/ModeToggle';
import Image from 'next/image';

export function Dashboard() {
  const { widgets, isAddModalOpen, setAddModalOpen, reorderWidgets, refreshWidget } = useWidgetStore();

  useEffect(() => {
    const interval = setInterval(() => {
      widgets.forEach(widget => {
        if (!widget.isLoading && widget.apiUrl) {
          refreshWidget(widget.id);
        }
      });
    }, 30 * 1000);

    return () => clearInterval(interval);
  }, [widgets, refreshWidget]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    reorderWidgets(result.source.index, result.destination.index);
  };

  const renderWidget = (widget: Widget) => {
    const props = { widget };
    
    switch (widget.type) {
      case 'card':
        return <CardWidget key={widget.id} {...props} />;
      case 'table':
        return <TableWidget key={widget.id} {...props} />;
      case 'chart':
        return <ChartWidget key={widget.id} {...props} />;
      default:
        return null;
    }
  };

  const getCurrentDate = () => {
    const date = new Date();
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-xl blur opacity-25"></div>
                <Image
                  src="/groww_img.png"
                  alt="Groww Logo"
                  width={48}
                  height={48}
                  className="relative object-contain rounded-xl"
                  priority
                  style={{ display: 'block' }}
                />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                    FinBoard
                  </h1>
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 rounded-full">
                    <div className="relative flex h-2 w-2">
                      <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></div>
                      <div className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></div>
                    </div>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      Live
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  {getCurrentDate()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">


              
              {/* Mode Toggle */}
              <ModeToggle/>
              
              {widgets.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="relative group text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-xl"
                >
                  <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                </Button>
              )}
              
              <Button
                onClick={() => setAddModalOpen(true)}
                size="sm"
                className="relative group overflow-hidden bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-5 py-2 rounded-xl shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-emerald-500/30"
              >
                <span className="relative z-10 flex items-center">
                  <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  Add Widget
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Quick Stats - Enhanced design */}
        {widgets.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Total Widgets',
                value: widgets.length,
                icon: Grid3X3,
                color: 'blue',
                gradient: 'from-blue-500 to-blue-600',
                bgGradient: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
                status: 'Active',
                statusIcon: <Sparkles className="w-3 h-3" />
              },
              {
                title: 'Card Views',
                value: widgets.filter(w => w.type === 'card').length,
                icon: TrendingUp,
                color: 'emerald',
                gradient: 'from-emerald-500 to-emerald-600',
                bgGradient: 'from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20',
                status: 'Live data',
                statusIcon: <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              },
              {
                title: 'Data Tables',
                value: widgets.filter(w => w.type === 'table').length,
                icon: BarChart3,
                color: 'purple',
                gradient: 'from-purple-500 to-purple-600',
                bgGradient: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
                status: 'Synced',
                statusIcon: <Activity className="w-3 h-3" />
              },
              {
                title: 'Charts',
                value: widgets.filter(w => w.type === 'chart').length,
                icon: Activity,
                color: 'orange',
                gradient: 'from-orange-500 to-orange-600',
                bgGradient: 'from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20',
                status: 'Real-time',
                statusIcon: <Zap className="w-3 h-3 text-orange-500" />
              }
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card 
                  key={index} 
                  className="group relative overflow-hidden p-5 bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                  <div className="relative">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 bg-gradient-to-br ${stat.gradient} rounded-2xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {stat.title}
                      </p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {stat.statusIcon}
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          {stat.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Widgets Section */}
        <div className="space-y-6">
          {widgets.length > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Your Widgets
                </h2>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                  <Layers className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    {widgets.length} active
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full">
                <Eye className="w-3.5 h-3.5" />
                <span>Drag to reorder</span>
              </div>
            </div>
          )}

          {widgets.length > 0 ? (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="widgets">
                {(provided) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-6"
                  >
                    {widgets
                      .sort((a, b) => a.position - b.position)
                      .map((widget, index) => (
                        <Draggable key={widget.id} draggableId={widget.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`${
                                snapshot.isDragging 
                                  ? 'shadow-2xl scale-[1.02] rotate-1' 
                                  : ''
                              }`}
                              style={{
                                ...provided.draggableProps.style,
                                position: snapshot.isDragging ? 'relative' : 'static',
                                zIndex: snapshot.isDragging ? 50 : 'auto'
                              }}
                            >
                              <div className="w-full">
                                {renderWidget(widget)}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          ) : (
            /* Empty State - Enhanced design */
            <Card className="relative overflow-hidden bg-white dark:bg-gray-800 border-0 shadow-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50 dark:from-emerald-900/10 dark:via-blue-900/10 dark:to-purple-900/10 opacity-50"></div>
              <div className="relative text-center py-20 px-6">
                <div className="relative inline-block mb-8">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-3xl blur-2xl opacity-20 animate-pulse"></div>
                  <div className="relative w-24 h-24 bg-gradient-to-br from-emerald-100 to-blue-100 dark:from-emerald-900/30 dark:to-blue-900/30 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
                    <Plus className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Start Building Your Dashboard
                </h3>
                
                <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto leading-relaxed">
                  Connect to any API and create beautiful, real-time widgets to visualize your data.
                  Get started in seconds with our pre-built templates.
                </p>
                
                <div className="space-y-4">
                  <Button 
                    onClick={() => setAddModalOpen(true)}
                    className="group relative overflow-hidden bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white px-8 py-3 rounded-xl shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-emerald-500/30"
                  >
                    <span className="relative z-10 flex items-center text-base">
                      <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform duration-300" />
                      Create Your First Widget
                    </span>
                  </Button>
                  
                  <div className="flex items-center justify-center gap-8 text-xs text-gray-400 dark:text-gray-500">
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg group-hover:scale-110 transition-transform">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <span>Real-time data</span>
                    </div>
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-lg group-hover:scale-110 transition-transform">
                        <BarChart3 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <span>Multiple views</span>
                    </div>
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 bg-orange-100 dark:bg-orange-900/30 rounded-lg group-hover:scale-110 transition-transform">
                        <Zap className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                      </div>
                      <span>Auto-refresh</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <AddWidgetModal open={isAddModalOpen} onOpenChange={setAddModalOpen} />
      </div>
    </div>
  );
}