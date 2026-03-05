import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Search, TrendingUp, TrendingDown, AlertTriangle, 
  Info, Activity, ShieldAlert, BarChart2, CheckCircle2, 
  ChevronRight, Lock, Clock, Minus, RefreshCw, Loader2
} from 'lucide-react';

// --- DATA ENGINE: Pre-defined realistic profiles for top caps ---
const PREDEFINED_TICKERS = {
  BBCA: {
    price: "10,150", change: "+1.25%", isUp: true, score: 78,
    pe: "14.2x", peState: "Below Avg", peIcon: "down", peColor: "text-green-500",
    pbv: "4.8x", pbvState: "Over Avg", pbvIcon: "up", pbvColor: "text-red-500", yield: "3.2%",
    target: "Rp 11,200 - 12,000", currentK: "10.1k", targetPos: "70%", targetWidth: "25%",
    trend: "Above", volatility: "Low", fca: false,
    buyers: [{b: 'BK', t: 'Insti', v: '142B'}, {b: 'KZ', t: 'Insti', v: '89B'}, {b: 'AK', t: 'Insti', v: '45B'}],
    sellers: [{b: 'YP', t: 'Retail', v: '110B'}, {b: 'PD', t: 'Retail', v: '76B'}, {b: 'NI', t: 'Retail', v: '32B'}],
    drivers: [
      { text: "Insti foreign flow is accumulating", val: "+15", positive: true },
      { text: "Trading below historical valuation", val: "+10", positive: true },
      { text: "Short-term momentum is weak", val: "-3", positive: false }
    ]
  },
  BBRI: {
    price: "6,200", change: "+0.80%", isUp: true, score: 82,
    pe: "12.5x", peState: "Below Avg", peIcon: "down", peColor: "text-green-500",
    pbv: "2.8x", pbvState: "Avg", pbvIcon: "minus", pbvColor: "text-yellow-500", yield: "5.1%",
    target: "Rp 6,800 - 7,200", currentK: "6.2k", targetPos: "75%", targetWidth: "20%",
    trend: "Above", volatility: "Medium", fca: false,
    buyers: [{b: 'ZP', t: 'Insti', v: '210B'}, {b: 'RX', t: 'Insti', v: '155B'}, {b: 'BK', t: 'Insti', v: '88B'}],
    sellers: [{b: 'CC', t: 'Retail', v: '95B'}, {b: 'YP', t: 'Retail', v: '80B'}, {b: 'DX', t: 'Retail', v: '45B'}],
    drivers: [
      { text: "Massive foreign inflow detected", val: "+20", positive: true },
      { text: "Strong micro-lending growth", val: "+12", positive: true },
      { text: "NPL concerns slightly rising", val: "-5", positive: false }
    ]
  },
  BMRI: {
    price: "7,150", change: "-0.50%", isUp: false, score: 65,
    pe: "11.2x", peState: "Below Avg", peIcon: "down", peColor: "text-green-500",
    pbv: "2.2x", pbvState: "Below Avg", pbvIcon: "down", pbvColor: "text-green-500", yield: "4.8%",
    target: "Rp 7,800 - 8,200", currentK: "7.1k", targetPos: "60%", targetWidth: "30%",
    trend: "Below", volatility: "Medium", fca: false,
    buyers: [{b: 'AK', t: 'Insti', v: '110B'}, {b: 'YU', t: 'Insti', v: '65B'}],
    sellers: [{b: 'BK', t: 'Insti', v: '140B'}, {b: 'YP', t: 'Retail', v: '90B'}],
    drivers: [
      { text: "Attractive valuation metrics", val: "+15", positive: true },
      { text: "Technical trend broke support", val: "-10", positive: false },
      { text: "Mixed institutional positioning", val: "0", positive: false }
    ]
  },
  TLKM: {
    price: "3,850", change: "-1.20%", isUp: false, score: 40,
    pe: "15.8x", peState: "Over Avg", peIcon: "up", peColor: "text-red-500",
    pbv: "2.9x", pbvState: "Over Avg", pbvIcon: "up", pbvColor: "text-red-500", yield: "4.5%",
    target: "Rp 4,000 - 4,400", currentK: "3.8k", targetPos: "45%", targetWidth: "25%",
    trend: "Below", volatility: "Low", fca: false,
    buyers: [{b: 'PD', t: 'Retail', v: '60B'}, {b: 'YP', t: 'Retail', v: '55B'}],
    sellers: [{b: 'RX', t: 'Insti', v: '180B'}, {b: 'CS', t: 'Insti', v: '120B'}],
    drivers: [
      { text: "Heavy foreign distribution", val: "-20", positive: false },
      { text: "Trading below 200-day MA", val: "-15", positive: false },
      { text: "Dividend provides floor support", val: "+10", positive: true }
    ]
  },
  GOTO: {
    price: "68", change: "-5.88%", isUp: false, score: 18,
    pe: "N/A", peState: "Negative", peIcon: "minus", peColor: "text-gray-500",
    pbv: "0.8x", pbvState: "Below Avg", pbvIcon: "down", pbvColor: "text-green-500", yield: "0.0%",
    target: "Rp 50 - 75", currentK: "68", targetPos: "30%", targetWidth: "40%",
    trend: "Below", volatility: "Extreme", fca: true,
    buyers: [{b: 'YP', t: 'Retail', v: '12B'}, {b: 'PD', t: 'Retail', v: '8B'}, {b: 'NI', t: 'Retail', v: '5B'}],
    sellers: [{b: 'BK', t: 'Insti', v: '45B'}, {b: 'KZ', t: 'Insti', v: '32B'}, {b: 'CS', t: 'Insti', v: '21B'}],
    drivers: [
      { text: "FCA Board restricts liquidity", val: "-20", positive: false },
      { text: "Persistent institutional selling", val: "-15", positive: false },
      { text: "Trading at all-time lows (PBV < 1)", val: "+5", positive: true }
    ]
  }
};

// --- PROCEDURAL GENERATOR: Creates realistic data for ANY searched ticker ---
const generateProceduralTicker = (ticker) => {
  // Simple hash function for deterministic randomness
  let hash = 0;
  for (let i = 0; i < ticker.length; i++) {
    hash = ticker.charCodeAt(i) + ((hash << 5) - hash);
  }
  const seed = Math.abs(hash);
  
  const score = (seed % 90) + 5; // Score 5 to 94
  const isUp = seed % 2 === 0;
  const changeNum = ((seed % 500) / 100).toFixed(2);
  const priceNum = (seed % 9000) * 5 + 50; // Ranges ~50 to 45,000, increments of 5
  
  const brokers = ['YP', 'PD', 'CC', 'NI', 'BK', 'KZ', 'AK', 'ZP', 'RX', 'CS', 'YU', 'DX'];
  const getBroker = (offset) => brokers[(seed + offset) % brokers.length];
  const isInsti = (b) => ['BK', 'KZ', 'AK', 'ZP', 'RX', 'CS', 'YU'].includes(b);

  const peNum = ((seed % 300) / 10 + 5).toFixed(1);
  const pbvNum = ((seed % 100) / 10 + 0.5).toFixed(1);
  const yieldNum = (seed % 3) === 0 ? ((seed % 100) / 10).toFixed(1) : "0.0";
  
  return {
    price: priceNum.toLocaleString('en-US'), 
    change: isUp ? `+${changeNum}%` : `-${changeNum}%`, 
    isUp: isUp, 
    score: score,
    pe: `${peNum}x`, 
    peState: peNum > 15 ? "Over Avg" : "Below Avg", 
    peIcon: peNum > 15 ? "up" : "down", 
    peColor: peNum > 15 ? "text-red-500" : "text-green-500",
    pbv: `${pbvNum}x`, 
    pbvState: pbvNum > 2.5 ? "Over Avg" : "Below Avg", 
    pbvIcon: pbvNum > 2.5 ? "up" : "down", 
    pbvColor: pbvNum > 2.5 ? "text-red-500" : "text-green-500",
    yield: `${yieldNum}%`,
    target: `Rp ${(priceNum * 0.9).toLocaleString('en-US')} - ${(priceNum * 1.2).toLocaleString('en-US')}`, 
    currentK: priceNum > 1000 ? `${(priceNum/1000).toFixed(1)}k` : priceNum, 
    targetPos: `${(score % 40) + 30}%`, 
    targetWidth: `${(seed % 20) + 15}%`,
    trend: isUp ? "Above" : "Below", 
    volatility: seed % 3 === 0 ? "High" : (seed % 2 === 0 ? "Medium" : "Low"), 
    fca: priceNum < 100 && (seed % 2 === 0),
    buyers: [
      {b: getBroker(1), t: isInsti(getBroker(1)) ? 'Insti' : 'Retail', v: `${(seed % 50) + 10}B`},
      {b: getBroker(2), t: isInsti(getBroker(2)) ? 'Insti' : 'Retail', v: `${(seed % 30) + 5}B`}
    ],
    sellers: [
      {b: getBroker(3), t: isInsti(getBroker(3)) ? 'Insti' : 'Retail', v: `${(seed % 60) + 10}B`},
      {b: getBroker(4), t: isInsti(getBroker(4)) ? 'Insti' : 'Retail', v: `${(seed % 40) + 5}B`}
    ],
    drivers: [
      { text: isUp ? "Technical momentum strengthening" : "Technical trend weakening", val: isUp ? "+10" : "-10", positive: isUp },
      { text: peNum < 15 ? "Valuation below historical mean" : "Valuation stretched", val: peNum < 15 ? "+8" : "-8", positive: peNum < 15 },
      { text: (seed % 2 === 0) ? "Foreign accumulation detected" : "Retail distribution overhead", val: (seed % 2 === 0) ? "+12" : "-5", positive: (seed % 2 === 0) }
    ]
  };
};

export default function App() {
  const [searchInput, setSearchInput] = useState('');
  const [activeTicker, setActiveTicker] = useState('BBCA');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(PREDEFINED_TICKERS['BBCA']);
  const [currentTime, setCurrentTime] = useState('');

  // Update clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }) + ' WIB');
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  // Handle Search Submission
  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchInput.trim().toUpperCase();
    if (query.length < 3) return;

    setIsLoading(true);
    
    // Simulate network API request delay
    setTimeout(() => {
      setActiveTicker(query);
      if (PREDEFINED_TICKERS[query]) {
        setData(PREDEFINED_TICKERS[query]);
      } else {
        setData(generateProceduralTicker(query));
      }
      setIsLoading(false);
    }, 800);
  };

  // Derive Score Metrics
  const scoreConfig = useMemo(() => {
    const s = data.score;
    if (s >= 65) return { text: "Accumulate / Hold", color: "text-blue-400", bg: "bg-blue-600/10 border-blue-500/30", line: "bg-blue-500" };
    if (s >= 45) return { text: "Wait for Confirmation", color: "text-yellow-400", bg: "bg-yellow-600/10 border-yellow-500/30", line: "bg-yellow-500" };
    return { text: "Tighten Stop Loss", color: "text-red-400", bg: "bg-red-600/10 border-red-500/30", line: "bg-red-500" };
  }, [data.score]);

  // Generate deterministic pseudo-random chart bars based on ticker
  const chartBars = useMemo(() => {
    const seed = activeTicker.charCodeAt(0) + activeTicker.charCodeAt(activeTicker.length - 1);
    return [...Array(24)].map((_, i) => ({
      height: Math.max(10, ((seed * (i + 1) * 17) % 100)),
      isGreen: ((seed * i) % 3) !== 0
    }));
  }, [activeTicker]);

  return (
    <div className="min-h-screen bg-[#000000] text-gray-200 font-sans selection:bg-blue-900 selection:text-white pb-8 overflow-x-hidden">
      
      {/* GLOBAL HEADER */}
      <header className="sticky top-0 z-50 bg-[#08090a]/90 backdrop-blur-xl border-b border-[#1f2229] shadow-lg shadow-black/50">
        <div className="px-4 pt-4 pb-3">
          
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="bg-blue-500/10 p-1.5 rounded-lg border border-blue-500/20">
                <Activity className="text-blue-500" size={18} />
              </div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                IHSG <span className="text-gray-500 font-normal">Conviction</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-gray-500 font-mono hidden sm:block">Live • {currentTime}</span>
              <div className="bg-green-500/10 px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-green-400 uppercase tracking-wide">Open</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative w-full mb-4">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-12 py-3 border border-[#2a2e37] rounded-2xl bg-[#121418] text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-sm transition-all uppercase shadow-inner"
              placeholder="Search ticker (e.g., BBCA, ASII, AMMN)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              disabled={isLoading}
            />
            {isLoading ? (
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
                <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
              </div>
            ) : (
              <button 
                type="submit" 
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-bold text-blue-500 hover:text-blue-400 active:scale-95 transition-all"
              >
                GO
              </button>
            )}
          </form>

          {/* Quick Stats & Meter */}
          <div className={`bg-[#121418] rounded-2xl p-4 border border-[#1f2229] transition-opacity duration-300 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
            <div className="flex justify-between items-end mb-3">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold block mb-0.5">
                  {activeTicker} • Current Price
                </span>
                <div className="flex items-baseline gap-2">
                  {isLoading ? (
                    <div className="h-8 w-32 bg-[#1f2229] rounded animate-pulse"></div>
                  ) : (
                    <span className="text-2xl font-bold text-white font-mono tracking-tight">
                      Rp {data.price}
                    </span>
                  )}
                </div>
              </div>
              {!isLoading && (
                <div className={`${data.isUp ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'} px-2 py-1 rounded-lg border`}>
                  <span className="text-xs font-bold flex items-center">
                    {data.isUp ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />} 
                    {data.change}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-2">
              <div className="flex justify-between text-[10px] text-gray-500 uppercase tracking-wider font-semibold mb-1.5">
                <span>Panic</span>
                <span className="text-blue-400">Conviction</span>
              </div>
              <div className="h-2 w-full bg-[#1f2229] rounded-full relative overflow-visible">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 via-yellow-500 to-emerald-500 rounded-full opacity-60"></div>
                {!isLoading && (
                  <div 
                    className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-[3px] border-[#08090a] shadow-[0_0_12px_rgba(255,255,255,0.8)] z-10 transition-all duration-1000 ease-out"
                    style={{ left: `${data.score}%` }}
                  ></div>
                )}
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* DASHBOARD BODY */}
      <main className={`px-4 py-5 space-y-5 transition-all duration-500 ${isLoading ? 'opacity-30 scale-[0.98] blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
        
        {/* QUADRANT A: Flow Synthesizer */}
        <section className="bg-[#08090a] rounded-3xl border border-[#1f2229] p-5 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl"></div>
          
          <header className="flex items-center justify-between mb-5 relative z-10">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart2 className="text-blue-500" size={18} />
              Bandarmology
            </h2>
            <Info size={16} className="text-gray-600" />
          </header>
          
          <div className="relative h-32 w-full border border-[#1f2229] rounded-2xl bg-[#121418] mb-5 p-3 flex flex-col justify-end">
            <div className="absolute top-2 left-3 text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Net Foreign Flow</div>
            
            <div className="absolute bottom-0 left-3 right-3 h-16 flex items-end justify-between gap-[2px] opacity-70">
              {chartBars.map((bar, i) => (
                <div 
                  key={i} 
                  className={`w-full rounded-t-sm transition-all duration-700 ease-in-out ${bar.isGreen ? 'bg-green-600/80' : 'bg-red-600/80'}`}
                  style={{ height: `${bar.height}%` }}
                ></div>
              ))}
            </div>
            
            <svg className="absolute inset-0 h-full w-full opacity-90 transition-all duration-1000" preserveAspectRatio="none" viewBox="0 0 100 100">
              <polyline 
                points={data.isUp 
                  ? "0,80 10,75 20,85 30,60 40,65 50,40 60,45 70,30 80,20 90,25 100,10" 
                  : "0,20 10,25 20,15 30,40 40,35 50,60 60,55 70,70 80,80 90,75 100,90"} 
                fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-3 relative z-10">
            <div className="bg-[#121418] border border-green-900/30 rounded-2xl p-3">
              <div className="text-[10px] text-green-500 font-bold mb-2 uppercase tracking-wider flex items-center gap-1">
                <TrendingUp size={10} /> Top Buyers
              </div>
              <div className="space-y-2.5">
                {data.buyers.map((item, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-gray-200">{item.b}</span>
                      <span className={`text-[8px] px-1 py-0.5 rounded font-medium ${item.t === 'Insti' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'}`}>
                        {item.t}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{item.v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#121418] border border-red-900/30 rounded-2xl p-3">
              <div className="text-[10px] text-red-500 font-bold mb-2 uppercase tracking-wider flex items-center gap-1">
                <TrendingDown size={10} /> Top Sellers
              </div>
              <div className="space-y-2.5">
                {data.sellers.map((item, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-gray-200">{item.b}</span>
                      <span className={`text-[8px] px-1 py-0.5 rounded font-medium ${item.t === 'Insti' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'}`}>
                        {item.t}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">{item.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* QUADRANT B: Fundamental Anchor */}
        <section className="bg-[#08090a] rounded-3xl border border-[#1f2229] p-5 shadow-xl">
          <header className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="text-purple-500" size={18} />
              Value Check
            </h2>
            <Info size={16} className="text-gray-600" />
          </header>

          <div className="grid grid-cols-3 gap-2 mb-5">
            <div className="bg-[#121418] border border-[#1f2229] rounded-2xl p-3 flex flex-col items-center text-center">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold mb-1">P/E Ratio</span>
              <span className="text-sm font-bold text-white font-mono">{data.pe}</span>
              <span className={`text-[9px] ${data.peColor} mt-0.5 flex items-center gap-0.5`}>
                {data.peIcon === 'down' ? <TrendingDown size={8}/> : data.peIcon === 'up' ? <TrendingUp size={8}/> : <Minus size={8}/>} 
                {data.peState}
              </span>
            </div>
            <div className="bg-[#121418] border border-[#1f2229] rounded-2xl p-3 flex flex-col items-center text-center">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold mb-1">PBV</span>
              <span className="text-sm font-bold text-white font-mono">{data.pbv}</span>
              <span className={`text-[9px] ${data.pbvColor} mt-0.5 flex items-center gap-0.5`}>
                {data.pbvIcon === 'down' ? <TrendingDown size={8}/> : data.pbvIcon === 'up' ? <TrendingUp size={8}/> : <Minus size={8}/>} 
                {data.pbvState}
              </span>
            </div>
            <div className="bg-[#121418] border border-[#1f2229] rounded-2xl p-3 flex flex-col items-center text-center">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold mb-1">Yield</span>
              <span className="text-sm font-bold text-white font-mono">{data.yield}</span>
              <span className="text-[9px] text-blue-400 mt-0.5 flex items-center gap-0.5">
                <Clock size={8}/> Est. TTM
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#121418] to-[#1a1c23] border border-[#1f2229] rounded-2xl p-4">
            <div className="text-center mb-4">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold block mb-1">Fair Value Estimate</span>
              <div className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 font-mono tracking-tight">
                {data.target}
              </div>
            </div>

            <div className="w-full relative py-3 mt-2">
              <div className="h-1 w-full bg-gray-800 rounded-full"></div>
              
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-1.5 bg-blue-500/30 border border-blue-500/50 rounded-full z-0 transition-all duration-1000 ease-out"
                style={{ left: data.targetPos, width: data.targetWidth }}
              ></div>

              <div 
                className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-1000 ease-out"
                style={{ left: `calc(${data.score}% * 0.8 + 10%)` }} // Map current price visually relative to score
              >
                <div className="w-2.5 h-2.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)] z-10"></div>
                <span className="absolute top-3 text-[9px] text-gray-400 font-mono">{data.currentK}</span>
              </div>
              
              <div 
                className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-1000 ease-out"
                style={{ left: `calc(${data.targetPos} + (${data.targetWidth} / 2))` }}
              >
                <div className="w-1 h-2.5 bg-blue-400 z-10 rounded-full"></div>
                <span className="absolute bottom-3 text-[9px] font-bold text-blue-400 uppercase tracking-wider">Target</span>
              </div>
            </div>
          </div>
        </section>

        {/* QUADRANT C: Risk & FCA Diagnostic */}
        <section className="bg-[#08090a] rounded-3xl border border-[#1f2229] p-5 shadow-xl">
          <header className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="text-orange-500" size={18} />
              Risk Assessment
            </h2>
          </header>

          <div className="space-y-2 mb-4">
            <div className="bg-[#121418] rounded-2xl p-3.5 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gray-200">Technical Trend</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Vs 200-day MA</p>
              </div>
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${data.trend === 'Above' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {data.trend === 'Above' ? <CheckCircle2 size={12} /> : <TrendingDown size={12} />}
                <span className="text-[10px] font-bold">{data.trend}</span>
              </div>
            </div>

            <div className="bg-[#121418] rounded-2xl p-3.5 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gray-200">Volatility Score</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Historical swings</p>
              </div>
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${data.volatility === 'Extreme' || data.volatility === 'High' ? 'bg-red-500/10 border-red-500/20 text-red-400' : data.volatility === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 'bg-green-500/10 border-green-500/20 text-green-400'}`}>
                {data.volatility === 'Low' ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                <span className="text-[10px] font-bold">{data.volatility}</span>
              </div>
            </div>
          </div>

          {data.fca ? (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-3.5 flex items-start gap-3">
              <AlertTriangle className="text-yellow-500 shrink-0 mt-0.5 animate-pulse" size={16} /> 
              <div>
                <h4 className="text-xs font-bold text-yellow-500 flex items-center gap-2">
                  FCA Board Watch
                  <span className="text-[8px] bg-yellow-500 text-black px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">ACTIVE</span>
                </h4>
                <p className="text-[10px] text-yellow-600/80 mt-1 leading-relaxed">
                  Trading under Full Call Auction. Order book visibility restricted. Expect sudden price gaps.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-[#121418] border border-[#1f2229] rounded-2xl p-3.5 flex items-start gap-3">
              <ShieldAlert className="text-gray-500 shrink-0 mt-0.5" size={16} /> 
              <div>
                <h4 className="text-xs font-bold text-gray-300 flex items-center gap-2">
                  FCA Board Watch
                  <span className="text-[8px] bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold">Not Listed</span>
                </h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">
                  Normal trading board. No auction restrictions or blind orderbook.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* QUADRANT D: The Decision Matrix */}
        <section className={`bg-gradient-to-b from-[#121826] to-[#080b12] rounded-3xl border ${scoreConfig.line.replace('bg-', 'border-')}/30 p-1 shadow-[0_8px_32px_rgba(30,58,138,0.15)] relative overflow-hidden mt-6 transition-colors duration-1000`}>
          <div className={`absolute top-0 right-0 w-48 h-48 ${scoreConfig.line.replace('bg-', 'bg-')}/10 rounded-full blur-3xl pointer-events-none transition-colors duration-1000`}></div>
          
          <div className="bg-[#08090a]/60 backdrop-blur-md rounded-[22px] p-5 relative z-10">
            <header className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">The Decision Matrix</h2>
              <div className={`${scoreConfig.line.replace('bg-', 'bg-')}/20 border ${scoreConfig.line.replace('bg-', 'border-')}/30 w-6 h-6 rounded-full flex items-center justify-center animate-pulse`}>
                <Activity size={12} className={scoreConfig.color} />
              </div>
            </header>

            <div className="flex flex-col items-center text-center border-b border-gray-800/50 pb-5 mb-5">
              <div className="w-24 h-24 rounded-full border-4 border-[#121418] bg-[#08090a] flex flex-col items-center justify-center shadow-inner mb-4 relative overflow-hidden">
                <div 
                  className={`absolute inset-0 border-4 ${scoreConfig.line.replace('bg-', 'border-')} rounded-full opacity-60 transition-all duration-1000`} 
                  style={{ clipPath: `inset(${100 - data.score}% 0 0 0)` }}
                ></div>
                
                <span className="text-3xl font-bold text-white font-mono tracking-tighter leading-none relative z-10">{data.score}</span>
                <span className="text-[9px] text-gray-400 uppercase tracking-widest mt-1 relative z-10">Score</span>
              </div>
              
              <div className={`${scoreConfig.bg} border rounded-2xl py-3 px-6 w-full relative overflow-hidden transition-all duration-500`}>
                <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${scoreConfig.line}`}></div>
                <span className={`block text-[9px] ${scoreConfig.color} uppercase tracking-widest font-bold mb-0.5`}>Recommended Action</span>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg font-bold text-white">{scoreConfig.text}</span>
                  <ChevronRight size={16} className={scoreConfig.color} />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-[10px] font-bold text-gray-500 mb-3 uppercase tracking-widest">Key Drivers</h3>
              <ul className="space-y-3">
                {data.drivers.map((driver, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className={`mt-0.5 p-1 rounded-lg shrink-0 ${driver.positive ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                      {driver.positive ? <CheckCircle2 size={12} className="text-green-500" /> : <TrendingDown size={12} className="text-red-500" />}
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      {driver.text} <span className={`font-mono text-[10px] ml-1 font-bold ${driver.positive ? 'text-green-400' : 'text-red-400'}`}>{driver.val}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            
          </div>
        </section>

      </main>
    </div>
  );
}