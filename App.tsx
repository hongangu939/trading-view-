
import React, { useState, useEffect } from 'react';
import { GeneratorParams, RiskProfile, StrategyType, ASSET_OPTIONS, GeneratedScript, StrategyReport, PRO_INDICATORS, IndicatorDef, TIMEFRAME_OPTIONS } from './types';
import { generateStrategy } from './services/geminiService';
import MarketViz from './components/MarketViz';
import { ActivityIcon, CodeIcon, ZapIcon, CopyIcon, CheckIcon, SlidersIcon, EditIcon, ChartBarIcon, InfoIcon } from './components/Icons';

// Simple Clock Icon component
const ClockIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);

const TrashIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
);

// Tooltip Component
const Tooltip = ({ content, title }: { content: string; title: string }) => (
  <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-slate-800 border border-indigo-500/30 rounded-lg shadow-xl text-left z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
    <div className="font-bold text-indigo-300 text-xs mb-1">{title}</div>
    <div className="text-[10px] text-slate-300 leading-relaxed">{content}</div>
    <div className="absolute bottom-[-5px] left-3 w-3 h-3 bg-slate-800 border-b border-r border-indigo-500/30 transform rotate-45"></div>
  </div>
);

// Report Component
const ReportView = ({ report }: { report: StrategyReport }) => {
  if (!report || !report.metrics) return <div className="p-8 text-slate-500 text-center">暂无报告数据</div>;

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">胜率 (Win Rate)</div>
          <div className="text-2xl font-bold text-green-400">{report.metrics.winRate}</div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">盈亏比 (Profit Factor)</div>
          <div className="text-2xl font-bold text-indigo-400">{report.metrics.profitFactor}</div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">净利润 (Net Profit)</div>
          <div className="text-2xl font-bold text-blue-400">{report.metrics.netProfit}</div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-center">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">最大回撤 (Drawdown)</div>
          <div className="text-2xl font-bold text-red-400">{report.metrics.maxDrawdown}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/30">
          <h4 className="text-green-400 font-semibold mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            核心优势 (Strengths)
          </h4>
          <ul className="space-y-2">
            {report.strengths.map((s, i) => (
              <li key={i} className="text-sm text-slate-300 flex items-start">
                <span className="w-1.5 h-1.5 bg-green-500/50 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-700/30">
          <h4 className="text-red-400 font-semibold mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            潜在风险 (Weaknesses)
          </h4>
          <ul className="space-y-2">
            {report.weaknesses.map((w, i) => (
              <li key={i} className="text-sm text-slate-300 flex items-start">
                <span className="w-1.5 h-1.5 bg-red-500/50 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-900/20 to-purple-900/20 p-4 rounded-xl border border-indigo-500/20">
        <h4 className="text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">最佳市场环境 (Market Fit)</h4>
        <p className="text-sm text-slate-300">{report.marketFit}</p>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<GeneratedScript | null>(null);
  
  // Load history from localStorage on initial mount
  const [history, setHistory] = useState<GeneratedScript[]>(() => {
    try {
      const saved = localStorage.getItem('tradingview_gen_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load history", e);
      return [];
    }
  });

  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'report' | 'code'>('report');
  
  // Renaming state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const [params, setParams] = useState<GeneratorParams>({
    assetClass: ASSET_OPTIONS[0].value,
    timeframe: '1h',
    riskProfile: RiskProfile.BALANCED,
    strategyType: StrategyType.TREND_FOLLOWING,
    indicators: ['Order Blocks', 'FVG', 'EMA Cloud'], // Default pro indicators
    useAIOptimization: true,
  });

  // Save history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('tradingview_gen_history', JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  }, [history]);

  const handleIndicatorToggle = (indicatorId: string) => {
    setParams(prev => {
      if (prev.indicators.includes(indicatorId)) {
        return { ...prev, indicators: prev.indicators.filter(i => i !== indicatorId) };
      }
      return { ...prev, indicators: [...prev.indicators, indicatorId] };
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setCurrentResult(null);
    try {
      const res = await generateStrategy(params);
      
      const newScript: GeneratedScript = {
        id: crypto.randomUUID(),
        code: res.code,
        explanation: res.explanation,
        report: res.report,
        timestamp: Date.now(),
        asset: params.assetClass,
        strategyType: params.strategyType,
        customName: `${params.assetClass} (${params.timeframe.toUpperCase()})` // Include timeframe in default name
      };

      setCurrentResult(newScript);
      setHistory(prev => [newScript, ...prev]);
      setActiveTab('report'); // Show report first for excitement
    } catch (err: any) {
      setError(err.message || "Failed to generate strategy. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: GeneratedScript) => {
    if (editingId) return; 
    setCurrentResult(item);
    setActiveTab('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentResult?.id === id) {
      setCurrentResult(null);
    }
  };

  const handleStartEdit = (e: React.MouseEvent, item: GeneratedScript) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditValue(item.customName || item.asset);
  };

  const handleSaveEdit = (id: string) => {
    if (!editValue.trim()) {
      setEditingId(null);
      return;
    }
    
    setHistory(prev => prev.map(item => 
      item.id === id ? { ...item, customName: editValue.trim() } : item
    ));
    
    // Also update current result if it's the one being edited
    if (currentResult?.id === id) {
      setCurrentResult(prev => prev ? { ...prev, customName: editValue.trim() } : null);
    }
    
    setEditingId(null);
  };

  const copyToClipboard = () => {
    if (currentResult?.code) {
      navigator.clipboard.writeText(currentResult.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Group indicators by category
  const groupedIndicators = PRO_INDICATORS.reduce((acc, curr) => {
    if (!acc[curr.category]) acc[curr.category] = [];
    acc[curr.category].push(curr);
    return acc;
  }, {} as Record<string, typeof PRO_INDICATORS>);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Header & Sidebar */}
        <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
          <div className="flex items-center space-x-3 mb-2">
            <div className="p-3 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/30">
              <ZapIcon className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">AlphaScript AI</h1>
              <p className="text-slate-400 text-sm">Pro Futures Strategy Generator</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex-shrink-0">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

            <div className="flex items-center space-x-2 mb-6 text-indigo-400">
              <SlidersIcon className="w-5 h-5" />
              <h2 className="font-semibold uppercase tracking-wider text-sm">核心配置 (Configuration)</h2>
            </div>

            <div className="space-y-5 relative z-10">
              {/* Asset Class */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">目标资产 (Futures/Asset)</label>
                <div className="relative">
                  <select 
                    value={params.assetClass}
                    onChange={(e) => setParams({...params, assetClass: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition appearance-none text-slate-200"
                  >
                    {ASSET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-3.5 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                  </div>
                </div>
              </div>

               {/* Timeframe Select */}
               <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">时间周期 (Timeframe)</label>
                <div className="relative">
                  <select 
                    value={params.timeframe}
                    onChange={(e) => setParams({...params, timeframe: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition appearance-none text-slate-200"
                  >
                    {TIMEFRAME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-3.5 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                  </div>
                </div>
              </div>

              {/* Strategy Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">策略逻辑 (Strategy Logic)</label>
                <select 
                  value={params.strategyType}
                  onChange={(e) => setParams({...params, strategyType: e.target.value as StrategyType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition"
                >
                  {Object.values(StrategyType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Risk Profile */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">风控模型 (Risk Management)</label>
                <select 
                  value={params.riskProfile}
                  onChange={(e) => setParams({...params, riskProfile: e.target.value as RiskProfile})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition"
                >
                  {Object.values(RiskProfile).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Indicators - Refactored */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <label className="block text-xs font-semibold text-slate-400 uppercase">
                     高级指标组合 (Pro Indicators)
                   </label>
                   <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">Hover for tips</span>
                </div>
                
                <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
                  {Object.entries(groupedIndicators).map(([category, indicators]) => (
                    <div key={category}>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 border-b border-slate-800 pb-1">{category}</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {indicators.map((ind) => (
                          <div key={ind.id} className="flex items-stretch group">
                             <button
                                onClick={() => handleIndicatorToggle(ind.id)}
                                className={`flex-1 text-xs px-3 py-2 rounded-l-md border-y border-l transition-all duration-200 text-left truncate ${
                                  params.indicators.includes(ind.id)
                                    ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-200'
                                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                }`}
                              >
                                {ind.name}
                              </button>
                              <div className={`w-8 flex items-center justify-center border-y border-r rounded-r-md transition-colors relative group ${
                                  params.indicators.includes(ind.id)
                                    ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                                    : 'bg-slate-800 border-slate-700 text-slate-500'
                              }`}>
                                <InfoIcon className="w-3.5 h-3.5 cursor-help" />
                                <Tooltip title={ind.name} content={`${ind.description}\n\n👉 用法: ${ind.usage}`} />
                              </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <button
                onClick={handleGenerate}
                disabled={loading}
                className={`w-full py-4 mt-6 rounded-xl font-bold text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
                  loading 
                    ? 'bg-slate-700 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-indigo-500/25 hover:shadow-indigo-500/40'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center space-x-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>回测模拟中...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <ZapIcon className="w-5 h-5" />
                    <span>生成高盈亏比策略</span>
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* History Section */}
          <div className="flex-1 min-h-0 bg-slate-900 border border-slate-800 rounded-2xl p-4 overflow-hidden flex flex-col">
            <div className="flex items-center space-x-2 mb-4 text-slate-400 pb-2 border-b border-slate-800">
              <ClockIcon className="w-4 h-4" />
              <h3 className="font-semibold text-xs uppercase tracking-wider">历史记录 (History)</h3>
            </div>
            
            <div className="overflow-y-auto space-y-2 pr-2 custom-scrollbar flex-1">
              {history.length === 0 ? (
                <div className="text-center py-8 text-slate-600 text-sm">
                  暂无生成记录
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => loadHistoryItem(item)}
                    className={`group p-3 rounded-lg border cursor-pointer transition-all hover:border-slate-600 ${
                      currentResult?.id === item.id 
                        ? 'bg-indigo-900/20 border-indigo-500/50' 
                        : 'bg-slate-800/50 border-slate-700/50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0 mr-2">
                        {editingId === item.id ? (
                           <input 
                              type="text" 
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => handleSaveEdit(item.id)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(item.id)}
                              onClick={(e) => e.stopPropagation()}
                              autoFocus
                              className="w-full bg-slate-900 text-xs text-white border border-indigo-500 rounded px-1 py-0.5 outline-none"
                           />
                        ) : (
                           <div className="text-xs font-bold text-indigo-300 mb-1 truncate" title={item.customName || item.asset}>
                              {item.customName || item.asset}
                           </div>
                        )}
                        <div className="text-[10px] text-slate-400 flex items-center gap-2">
                           <span className="truncate">{item.strategyType.split(' ')[0]}</span>
                           <span className="w-1 h-1 bg-slate-600 rounded-full flex-shrink-0"></span>
                           <span className="flex-shrink-0">{formatDate(item.timestamp)}</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => handleStartEdit(e, item)}
                          className="p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-slate-300 transition-all"
                          title="Rename"
                        >
                          <EditIcon className="w-3 h-3" />
                        </button>
                        <button 
                          onClick={(e) => deleteHistoryItem(e, item.id)}
                          className="p-1 hover:bg-red-500/20 rounded text-slate-500 hover:text-red-400 transition-all"
                          title="Delete"
                        >
                          <TrashIcon className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          
          <MarketViz />

          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
            <div className="border-b border-slate-800 bg-slate-900/50 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CodeIcon className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold text-slate-200">
                   {currentResult ? (currentResult.customName || currentResult.asset) : 'System Output'}
                </h3>
                {currentResult && <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded border border-green-500/20">Success</span>}
              </div>
              {currentResult && (
                <div className="flex space-x-2">
                    <button 
                      onClick={() => setActiveTab('report')}
                      className={`flex items-center space-x-1 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${activeTab === 'report' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'}`}
                    >
                      <ChartBarIcon className="w-4 h-4" />
                      <span>策略报告 (Report)</span>
                    </button>
                    <button 
                      onClick={() => setActiveTab('code')}
                      className={`flex items-center space-x-1 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${activeTab === 'code' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'}`}
                    >
                      <CodeIcon className="w-4 h-4" />
                      <span>代码 (Code)</span>
                    </button>
                    <div className="w-px h-6 bg-slate-700 mx-2"></div>
                    <button 
                      onClick={copyToClipboard}
                      className="flex items-center space-x-1 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700"
                    >
                      {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
                      <span>{copied ? '已复制' : 'Copy'}</span>
                    </button>
                </div>
              )}
            </div>

            <div className="flex-1 p-0 relative bg-[#0b1120] flex flex-col">
              {error && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-8">
                  <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-6 rounded-xl max-w-md text-center">
                     <div className="text-lg font-bold mb-2">生成失败</div>
                     <p className="text-sm opacity-80">{error}</p>
                     <button 
                      onClick={() => setError(null)}
                      className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm"
                     >
                       关闭
                     </button>
                  </div>
                </div>
              )}

              {currentResult ? (
                <div className="h-full flex flex-col">
                   <div className="p-6 border-b border-slate-800 bg-indigo-900/10 backdrop-blur-sm">
                    <h4 className="text-sm font-bold text-indigo-300 mb-2 flex items-center">
                       <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                       策略核心逻辑 (Alpha)
                    </h4>
                    <p className="text-slate-300 text-sm leading-relaxed font-medium">{currentResult.explanation}</p>
                  </div>
                  
                  <div className="flex-1 overflow-auto relative custom-scrollbar">
                     {activeTab === 'report' && currentResult.report ? (
                        <ReportView report={currentResult.report} />
                     ) : (
                        <pre className="p-6 text-sm font-mono text-blue-100/90 leading-6">
                          <code>{currentResult.code}</code>
                        </pre>
                     )}
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-6 p-12">
                  <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center border border-slate-700/50">
                     <ActivityIcon className="w-10 h-10 opacity-30" />
                  </div>
                  <div className="text-center max-w-md">
                    <h3 className="text-lg font-semibold text-slate-400 mb-2">等待指令</h3>
                    <p className="text-sm opacity-60">
                      请在左侧选择目标资产和参数。Gemini 3.0 Pro 将为您构建基于 1H 周期的专业量化策略并进行回测。
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 w-full max-w-sm opacity-40 text-[10px] uppercase tracking-wider font-mono">
                    <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50 text-center">Liquidity Grabs</div>
                    <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50 text-center">Backtest Simulation</div>
                    <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50 text-center">Order Blocks</div>
                    <div className="bg-slate-800/30 p-2 rounded border border-slate-700/50 text-center">Profit Analysis</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
