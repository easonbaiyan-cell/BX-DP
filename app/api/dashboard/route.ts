import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // 1. 从 Vercel 安全读取环境变量
  const appKey = process.env.APP_KEY;
  const appSecret = process.env.APP_SECRET;

  if (!appKey || !appSecret) {
      return NextResponse.json({ error: '密钥未配置' }, { status: 500 });
  }

  // 2. 这里的 URL 需要换成你实际销售平台提供的数据接口地址
  const apiUrl = 'https://真实的第三方API地址.com/api/v1/dashboard/stats';

  try {
    // 3. 向真实的 API 发送请求
    // 注意：各大平台的安全鉴权机制不同，这里通常不是直接把 secret 写在 URL 里，而是需要进行 MD5 签名或者放在 Header 里。
    const response = await fetch(`${apiUrl}?appKey=${appKey}&secret=${appSecret}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) throw new Error('第三方 API 请求失败');

    // 获取真实的第三方返回数据
    const realData = await response.json();

    // 4. 数据清洗：将平台返回的字段，转换为我们前端页面需要的字段
    const formattedData = {
      metrics: {
        gmv: realData.gmv_total || 0,
        orders: realData.order_count || 0,
        buyers: realData.buyer_count || 0,
        aov: realData.average_order_value || 0,
        profit: realData.profit_total || 0,
        refund: realData.refund_total || 0
      },
      trend: realData.trend_list || [], // 必须是 [{date: "07-28", gmv: 1000}, ...] 格式
      funnel: {
        ordered: realData.funnel.ordered || 0,
        paid: realData.funnel.paid || 0,
        fulfilled: realData.funnel.fulfilled || 0,
        paidRate: realData.funnel.paidRate || '0%',
        fulfilledRate: realData.funnel.fulfilledRate || '0%',
      }
    };

    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('获取真实数据失败:', error);
    return NextResponse.json({ error: 'Failed to fetch real data' }, { status: 500 });
  }
}
