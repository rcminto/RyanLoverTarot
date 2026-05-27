const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return { statusCode: 200, headers, body: JSON.stringify({ todayTotal: 0, sameCardCount: 0, sameCardReversedCount: 0 }) };
    }

    // 获取今天的日期 (UTC)
    const today = new Date().toISOString().split('T')[0];

    // 从URL参数获取cardId
    const params = event.queryStringParameters || {};
    const cardId = params.cardId;

    // 获取今天所有抽牌记录
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/tarot_draws?select=card_id,is_reversed&draw_date=eq.${today}`,
      {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`
        }
      }
    );

    if (!response.ok) {
      return { statusCode: 200, headers, body: JSON.stringify({ todayTotal: 0, sameCardCount: 0, sameCardReversedCount: 0 }) };
    }

    const data = await response.json();

    // 统计今日总人数
    const todayTotal = data.length;

    // 统计抽到同一张牌的人数
    let sameCardCount = 0;
    let sameCardReversedCount = 0;
    if (cardId !== undefined) {
      data.forEach(item => {
        if (String(item.card_id) === String(cardId)) {
          sameCardCount++;
          if (item.is_reversed) {
            sameCardReversedCount++;
          }
        }
      });
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ todayTotal, sameCardCount, sameCardReversedCount })
    };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 200, headers, body: JSON.stringify({ todayTotal: 0, sameCardCount: 0, sameCardReversedCount: 0 }) };
  }
};
