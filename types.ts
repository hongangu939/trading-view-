
export enum RiskProfile {
  CONSERVATIVE = '保守 (Conservative)',
  BALANCED = '平衡 (Balanced)',
  AGGRESSIVE = '激进 (Aggressive)'
}

export enum StrategyType {
  TREND_FOLLOWING = '趋势跟踪 (Trend Following)',
  MEAN_REVERSION = '均值回归 (Mean Reversion)',
  BREAKOUT = '突破策略 (Breakout)',
  SCALPING = '剥头皮 (Scalping)',
  INSTITUTIONAL = '机构流 (Institutional Flow)'
}

export const TIMEFRAME_OPTIONS = [
  { label: '5 Minutes (M5)', value: '5m' },
  { label: '1 Hour (H1)', value: '1h' },
  { label: '4 Hours (H4)', value: '4h' },
] as const;

export const ASSET_OPTIONS = [
  // Crypto Futures
  { label: 'Bitcoin (BTCUSDT.P)', value: 'BTCUSDT.P' },
  { label: 'Ethereum (ETHUSDT.P)', value: 'ETHUSDT.P' },
  { label: 'Solana (SOLUSDT.P)', value: 'SOLUSDT.P' },
  { label: 'Ripple (XRPUSDT.P)', value: 'XRPUSDT.P' },
  { label: 'Binance Coin (BNBUSDT.P)', value: 'BNBUSDT.P' },
  { label: 'Dogecoin (DOGEUSDT.P)', value: 'DOGEUSDT.P' },
  { label: 'Cardano (ADAUSDT.P)', value: 'ADAUSDT.P' },
  { label: 'Polygon (MATICUSDT.P)', value: 'MATICUSDT.P' },
  
  // Commodities
  { label: 'Gold Futures (GC1!)', value: 'GC1!' },
  { label: 'Silver Futures (SI1!)', value: 'SI1!' },
  { label: 'Crude Oil (CL1!)', value: 'CL1!' },
  { label: 'Natural Gas (NG1!)', value: 'NG1!' },
  { label: 'Copper (HG1!)', value: 'HG1!' },

  // Indices
  { label: 'Nasdaq 100 (NQ1!)', value: 'NQ1!' },
  { label: 'S&P 500 (ES1!)', value: 'ES1!' },
  { label: 'Dow Jones (YM1!)', value: 'YM1!' },
  { label: 'DAX 40 (FDAX1!)', value: 'FDAX1!' },
  { label: 'Nikkei 225 (NK1!)', value: 'NK1!' },

  // Forex Futures (Major)
  { label: 'Euro FX (6E1!)', value: '6E1!' },
  { label: 'British Pound (6B1!)', value: '6B1!' },
  { label: 'Japanese Yen (6J1!)', value: '6J1!' },
  { label: 'Australian Dollar (6A1!)', value: '6A1!' },
  { label: 'Canadian Dollar (6C1!)', value: '6C1!' },
  { label: 'Swiss Franc (6S1!)', value: '6S1!' },
  { label: 'New Zealand Dollar (6N1!)', value: '6N1!' },

  // Forex Spot (Major Pairs)
  { label: 'EUR/USD (Spot)', value: 'EURUSD' },
  { label: 'GBP/USD (Spot)', value: 'GBPUSD' },
  { label: 'USD/JPY (Spot)', value: 'USDJPY' },
  { label: 'USD/CAD (Spot)', value: 'USDCAD' },
  { label: 'AUD/USD (Spot)', value: 'AUDUSD' },
  { label: 'USD/CHF (Spot)', value: 'USDCHF' },
  { label: 'NZD/USD (Spot)', value: 'NZDUSD' },
] as const;

export interface GeneratorParams {
  assetClass: string;
  timeframe: string;
  riskProfile: RiskProfile;
  strategyType: StrategyType;
  indicators: string[];
  useAIOptimization: boolean;
}

export interface BacktestMetrics {
  winRate: string;
  profitFactor: string;
  maxDrawdown: string;
  netProfit: string;
  totalTrades: number;
}

export interface StrategyReport {
  metrics: BacktestMetrics;
  strengths: string[];
  weaknesses: string[];
  marketFit: string;
}

export interface GeneratedScript {
  id: string;
  code: string;
  explanation: string;
  timestamp: number;
  asset: string;
  strategyType: string;
  customName?: string;
  report?: StrategyReport;
}

export interface IndicatorDef {
  id: string;
  name: string;
  category: 'Smart Money (SMC)' | 'Trend (趋势)' | 'Momentum (动能)' | 'Volatility (波动)';
  description: string;
  usage: string;
}

export const PRO_INDICATORS: IndicatorDef[] = [
  // Smart Money
  {
    id: 'Order Blocks',
    name: 'Order Blocks (订单块)',
    category: 'Smart Money (SMC)',
    description: '识别机构大单入场的特定K线区域，通常作为强力的支撑或阻力位。',
    usage: '在 H1 图表上，当价格回调至 Bullish Order Block 时做多；反弹至 Bearish Order Block 时做空。结合 FVG 使用胜率极高。'
  },
  {
    id: 'FVG',
    name: 'Fair Value Gap (FVG)',
    category: 'Smart Money (SMC)',
    description: '价格快速移动留下的不平衡区域，市场倾向于“回补”这些缺口。',
    usage: '等待价格回补 FVG 区域后出现反转信号入场。作为目标位或入场位非常精准。'
  },
  {
    id: 'VWAP',
    name: 'VWAP (成交量加权平均价)',
    category: 'Smart Money (SMC)',
    description: '机构交易员的基准指标，反映了基于成交量的真实平均价格。',
    usage: '价格在 VWAP 之上只做多，之下只做空。回调至 VWAP 且企稳是绝佳的日内/短线入场点。'
  },
  // Trend
  {
    id: 'EMA Cloud',
    name: 'EMA Ribbon (均线流)',
    category: 'Trend (趋势)',
    description: '使用多条指数移动平均线（如 20/50/100/200）形成的趋势带。',
    usage: '均线发散且价格在带状上方时顺势做多。均线交叉或价格跌破均线流是离场信号。'
  },
  {
    id: 'Supertrend',
    name: 'Supertrend (超级趋势)',
    category: 'Trend (趋势)',
    description: '基于 ATR 的趋势跟踪指标，清晰地显示当前市场方向和止损位。',
    usage: '指标变绿做多，变红做空。作为移动止损策略非常有效，能抓住大波段。'
  },
  // Momentum
  {
    id: 'RSI Divergence',
    name: 'RSI Divergence (背离)',
    category: 'Momentum (动能)',
    description: '相对强弱指标，专注于价格创新高/低但 RSI 未确认的背离现象。',
    usage: '顶背离（价格新高RSI新低）是强烈做空信号；底背离是强烈做多信号。适合捕捉反转。'
  },
  {
    id: 'Stoch RSI',
    name: 'Stochastic RSI',
    category: 'Momentum (动能)',
    description: '结合了随机指标灵敏度的 RSI，反应更迅速。',
    usage: '在超卖区（<20）金叉做多，在超买区（>80）死叉做空。适合震荡行情或找精准入场点。'
  },
  // Volatility
  {
    id: 'ATR Trailing Stop',
    name: 'ATR Trailing Stop',
    category: 'Volatility (波动)',
    description: '基于平均真实波幅的动态止损线，适应市场波动率。',
    usage: '用于保护利润。随着价格有利运行，止损线自动跟随，确保持仓直到趋势真正反转。'
  },
  {
    id: 'Bollinger Bands',
    name: 'Bollinger Bands (布林带)',
    category: 'Volatility (波动)',
    description: '基于标准差的通道，反映价格的相对高低和波动率挤压。',
    usage: '“挤压（Squeeze）”后突破是爆发性行情的开始。价格触及上轨回调做空，触及下轨反弹做多。'
  }
];
