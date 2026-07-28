'use client';

import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';

interface DashboardData {
  metrics: {
    gmv: number;
    orders: number;
    buyers: number;
    aov: number;
    profit: number;
    refund: number;
  };
  trend: { date: string; gmv: number }[];
  funnel: {
    orders: number;
    payments: number;
    fulfillments: number;
  };
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/dashboard');
        const json = await response.json();
        setData(json);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#1a1a2e] to-black text-white flex items-center justify-center">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl shadow-xl p-8 flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
          <p className="text-gray-400">Loading Dashboard Data...</p>
        </div>
      </div>
    );
  }

  const { metrics, trend, funnel } = data;

  const chartOptions = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      backgroundColor: 'rgba(20, 20, 20, 0.8)',
      borderColor: 'rgba(255, 255, 255, 0.1)',
      textStyle: { color: '#fff' }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.map((t) => t.date),
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: '#9ca3af' }, // text-gray-400
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } },
      axisLabel: { color: '#9ca3af' },
    },
    series: [
      {
        name: 'GMV',
        type: 'line',
        smooth: true,
        lineStyle: { color: '#4ade80', width: 3 }, // text-green-400
        itemStyle: { color: '#4ade80' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(74, 222, 128, 0.5)' },
              { offset: 1, color: 'rgba(74, 222, 128, 0.05)' },
            ],
          },
        },
        data: trend.map((t) => t.gmv),
      },
    ],
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#1a1a2e] to-black text-white p-6 md:p-10 flex flex-col gap-8 font-sans">
      {/* Top Console */}
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold tracking-wide text-gray-200">Data Dashboard</h1>
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-6 py-2 shadow-lg flex gap-4 text-sm text-gray-300">
          <button className="hover:text-white transition-colors">Today</button>
          <button className="text-green-400 font-medium">Last 26 Days</button>
          <button className="hover:text-white transition-colors">Year to Date</button>
        </div>
      </header>

      {/* Super Data Area */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col justify-center items-start relative overflow-hidden group">
          <div className="absolute -inset-1 bg-gradient-to-r from-green-500/20 to-transparent blur-2xl group-hover:from-green-500/30 transition-all"></div>
          <h2 className="text-gray-400 text-lg uppercase tracking-wider mb-2 relative z-10">Total GMV</h2>
          <div className="text-5xl md:text-6xl font-extrabold tracking-tighter text-white relative z-10">
            {formatCurrency(metrics.gmv)}
          </div>
          <div className="mt-4 text-green-400 text-lg font-medium relative z-10 flex items-center gap-1">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
             +12.5% from last period
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col justify-center items-start relative overflow-hidden group">
           <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-transparent blur-2xl group-hover:from-blue-500/30 transition-all"></div>
          <h2 className="text-gray-400 text-lg uppercase tracking-wider mb-2 relative z-10">Net Profit</h2>
          <div className="text-5xl md:text-6xl font-extrabold tracking-tighter text-white relative z-10">
            {formatCurrency(metrics.profit)}
          </div>
          <div className="mt-4 text-green-400 text-lg font-medium relative z-10 flex items-center gap-1">
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
             +8.2% from last period
          </div>
        </div>
      </section>

      {/* Grid Metrics Area */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Orders', value: metrics.orders.toLocaleString(), status: 'up', percentage: '4.2' },
          { label: 'Buyers', value: metrics.buyers.toLocaleString(), status: 'up', percentage: '2.1' },
          { label: 'AOV', value: formatCurrency(metrics.aov), status: 'down', percentage: '1.5' },
          { label: 'Refunds', value: formatCurrency(metrics.refund), status: 'down', percentage: '0.8' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
            <span className="text-gray-400 text-sm uppercase tracking-wider mb-1">{item.label}</span>
            <span className="text-2xl font-bold text-white mb-2">{item.value}</span>
            <span className={`text-sm font-medium flex items-center gap-1 ${item.status === 'up' ? 'text-green-400' : 'text-rose-400'}`}>
              {item.status === 'up' ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
              )}
              {item.percentage}%
            </span>
          </div>
        ))}
      </section>

      {/* Chart Area */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
          <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-4">GMV Trend</h2>
          <div className="flex-1 min-h-[300px]">
            <ReactECharts option={chartOptions} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">
          <h2 className="text-gray-400 text-sm uppercase tracking-wider mb-6">Sales Funnel</h2>
          <div className="flex-1 flex flex-col justify-center gap-8 relative">
            <div className="absolute left-[20px] top-4 bottom-4 w-0.5 bg-white/10 rounded"></div>

            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex justify-between items-end">
                <span className="text-gray-300 font-medium">Orders Placed</span>
                <span className="text-white font-bold">{funnel.orders.toLocaleString()}</span>
              </div>
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500/80 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex justify-between items-end">
                <span className="text-gray-300 font-medium flex items-center gap-2">
                   Payments
                   <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded">
                     {((funnel.payments / funnel.orders) * 100).toFixed(1)}%
                   </span>
                </span>
                <span className="text-white font-bold">{funnel.payments.toLocaleString()}</span>
              </div>
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-green-500/80 rounded-full" style={{ width: `${(funnel.payments / funnel.orders) * 100}%` }}></div>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex justify-between items-end">
                <span className="text-gray-300 font-medium flex items-center gap-2">
                   Fulfillments
                   <span className="text-xs text-gray-500 bg-white/5 px-2 py-0.5 rounded">
                     {((funnel.fulfillments / funnel.payments) * 100).toFixed(1)}%
                   </span>
                </span>
                <span className="text-white font-bold">{funnel.fulfillments.toLocaleString()}</span>
              </div>
              <div className="h-3 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500/80 rounded-full" style={{ width: `${(funnel.fulfillments / funnel.orders) * 100}%` }}></div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
