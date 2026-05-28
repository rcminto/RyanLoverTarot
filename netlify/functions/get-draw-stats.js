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

    // 用北京时间日期
    const now = new Date();
    const bjOffset = 8 * 60 * 60 * 1000;
    const bjDate = new Date(now.getTime() + bjOffset);
    const today = bjDate.toISOString().split('T')[0];

    const params = event.queryStringParameters || {};
    const cardId = params.cardId;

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
    const todayTotal = data.length;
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
