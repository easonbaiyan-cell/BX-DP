import { NextResponse } from 'next/server';

export async function GET() {
  const metrics = {
    gmv: 6022974.31,
    orders: 52933,
    buyers: 33246,
    aov: 181.16,
    profit: 808072.63,
    refund: 1212284.61,
  };

  const trend = [];
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - 26);

  for (let i = 0; i < 26; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(currentDate.getDate() + i);
    trend.push({
      date: currentDate.toISOString().split('T')[0],
      gmv: Math.floor(Math.random() * 500000) + 100000,
    });
  }

  const funnel = {
    orders: 55919,
    payments: 52933,
    fulfillments: 37556,
  };

  return NextResponse.json({
    metrics,
    trend,
    funnel,
  });
}
