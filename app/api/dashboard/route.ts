import { NextResponse } from 'next/server';
import crypto from 'crypto';

// Placeholder decryption function
function decryptData(encryptedData: string, key: string): unknown {
  try {
    // Attempt standard AES-256-CBC decryption if we have a key
    if (key && key.length === 32) {
      const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), Buffer.alloc(16, 0));
      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');
      return JSON.parse(decrypted);
    }
  } catch (_e) {
    // Fallback/Placeholder
  }
  return { encrypted: true };
}

export async function GET(_request: Request) {
  const appKey = process.env.APP_KEY;
  const appSecret = process.env.APP_SECRET;

  if (!appKey || !appSecret) {
      return NextResponse.json({ error: '密钥未配置' }, { status: 500 });
  }

  const apiUrl = 'https://bx.anyfit.cc/api';

  try {
    const publicParams = {
      method: 'vdian.data.business.get', // Placeholder for actual method if unknown
      access_token: appKey,
      version: '1.0',
      format: 'json'
    };

    // According to requirements: "输入参数必须以对象形式组织，包含 public（里面放 method 和 access_token 等公共参数）和 param（放具体的业务参数）。"
    const param = {};

    // URL encode strings
    const body = `param=${encodeURIComponent(JSON.stringify(param))}&public=${encodeURIComponent(JSON.stringify(publicParams))}`;

    const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
    });

    if (!response.ok) throw new Error('第三方 API 请求失败');

    let realData = await response.json();

    if (realData && realData.is_encrypted && typeof realData.data === 'string') {
       realData.data = decryptData(realData.data, appSecret);
       realData = realData.data;
    }

    const formattedData = {
      metrics: {
        gmv: realData.gmv_total || 0,
        orders: realData.order_count || 0,
        buyers: realData.buyer_count || 0,
        aov: realData.average_order_value || 0,
        profit: realData.profit_total || 0,
        refund: realData.refund_total || 0
      },
      trend: realData.trend_list || [],
      funnel: {
        ordered: realData.funnel?.ordered || 0,
        paid: realData.funnel?.paid || 0,
        fulfilled: realData.funnel?.fulfilled || 0,
        paidRate: realData.funnel?.paidRate || '0%',
        fulfilledRate: realData.funnel?.fulfilledRate || '0%'
      }
    };

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('获取真实数据失败:', error);
    return NextResponse.json({ error: 'Failed to fetch real data' }, { status: 500 });
  }
}
