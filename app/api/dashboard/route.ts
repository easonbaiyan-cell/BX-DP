import { NextResponse } from 'next/server';
import crypto from 'crypto';

const FALLBACK_DATA = {
  metrics: {
    gmv: 0,
    orders: 0,
    buyers: 0,
    aov: 0,
    profit: 0,
    refund: 0
  },
  trend: [],
  funnel: {
    orders: 0,
    payments: 0,
    fulfillments: 0,
    ordered: 0,
    paid: 0,
    fulfilled: 0,
    paidRate: '0%',
    fulfilledRate: '0%'
  }
};

function decryptData(encryptedData: string, key: string): any {
  if (!key || key.length !== 32) {
    throw new Error('Invalid or missing APP_SECRET for decryption (must be 32 chars)');
  }

  // Use a 16-byte zero IV as per standard/original code
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'utf8'), Buffer.alloc(16, 0));
  let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
  decrypted += decipher.final('utf8');

  return JSON.parse(decrypted);
}

export async function GET(_request: Request) {
  try {
    const appKey = process.env.APP_KEY;
    const appSecret = process.env.APP_SECRET;

    if (!appKey || !appSecret) {
      throw new Error('Environment variables APP_KEY or APP_SECRET are missing');
    }

    const apiUrl = 'https://bx.anyfit.cc/api';

    const publicParams = {
      method: 'vdian.data.business.get',
      access_token: appKey,
      version: '1.0',
      format: 'json'
    };

    const param = {};

    const body = `param=${encodeURIComponent(JSON.stringify(param))}&public=${encodeURIComponent(JSON.stringify(publicParams))}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });

    if (!response.ok) {
      throw new Error(`Third-party API request failed with status: ${response.status}`);
    }

    let realData = await response.json();

    if (realData && realData.is_encrypted && typeof realData.data === 'string') {
      realData.data = decryptData(realData.data, appSecret);
      realData = realData.data;
    } else if (realData && realData.data) {
      realData = realData.data;
    }

    const formattedData = {
      metrics: {
        gmv: realData?.gmv_total || 0,
        orders: realData?.order_count || 0,
        buyers: realData?.buyer_count || 0,
        aov: realData?.average_order_value || 0,
        profit: realData?.profit_total || 0,
        refund: realData?.refund_total || 0
      },
      trend: Array.isArray(realData?.trend_list) ? realData.trend_list : [],
      funnel: {
        orders: realData?.funnel?.ordered || realData?.funnel?.orders || 0,
        payments: realData?.funnel?.paid || realData?.funnel?.payments || 0,
        fulfillments: realData?.funnel?.fulfilled || realData?.funnel?.fulfillments || 0,
        ordered: realData?.funnel?.ordered || 0,
        paid: realData?.funnel?.paid || 0,
        fulfilled: realData?.funnel?.fulfilled || 0,
        paidRate: realData?.funnel?.paidRate || '0%',
        fulfilledRate: realData?.funnel?.fulfilledRate || '0%'
      }
    };

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('Failed to fetch or process dashboard data:', error);
    // Return FALLBACK_DATA with 200 OK so the frontend does not crash
    return NextResponse.json(FALLBACK_DATA, { status: 200 });
  }
}
