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
    const { cardId, cardName, isReversed } = JSON.parse(event.body);

    if (!cardId && cardId !== 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Missing cardId' }) };
    }

    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_KEY = process.env.SUPABASE_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, message: 'Skipped (not configured)' }) };
    }

    // 获取今天的日期 (UTC)
    const today = new Date().toISOString().split('T')[0];

    const response = await fetch(`${SUPABASE_URL}/rest/v1/tarot_draws`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        card_id: cardId,
        card_name: cardName || '',
        is_reversed: isReversed || false,
        draw_date: today
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Supabase error:', errorText);
      return { statusCode: 200, headers, body: JSON.stringify({ success: true, message: 'Save failed but OK' }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
  } catch (error) {
    console.error('Error:', error);
    return { statusCode: 200, headers, body: JSON.stringify({ success: true, message: error.message }) };
  }
};
