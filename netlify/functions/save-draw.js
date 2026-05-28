const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const body = JSON.parse(event.body);
    const { cardId, cardName, isReversed } = body;

    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      console.error('Missing env vars: SUPABASE_URL=', !!SUPABASE_URL, 'SUPABASE_KEY=', !!SUPABASE_KEY);
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase not configured' }) };
    }

    // 用北京时间日期
    const now = new Date();
    const bjOffset = 8 * 60 * 60 * 1000;
    const bjDate = new Date(now.getTime() + bjOffset);
    const today = bjDate.toISOString().split('T')[0];

    const payload = {
      card_id: Number(cardId),
      card_name: cardName || '',
      is_reversed: !!isReversed,
      draw_date: today
    };

    console.log('Saving draw:', JSON.stringify(payload));

    const response = await fetch(`${SUPABASE_URL}/rest/v1/tarot_draws`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    console.log('Supabase response status:', response.status, 'body:', responseText);

    if (!response.ok) {
      console.error('Supabase insert failed:', response.status, responseText);
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Supabase insert failed', detail: responseText }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true, data: responseText }) };
  } catch (error) {
    console.error('Function error:', error);
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};
