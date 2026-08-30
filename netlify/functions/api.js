const { handleRawBody, healthPayload, fail } = require('../../lib/classdesk-api');

const corsHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }

  if (event.httpMethod === 'GET') {
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(healthPayload()) };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: corsHeaders, body: JSON.stringify(fail(new Error('Method not allowed'))) };
  }

  try {
    const result = await handleRawBody(event.body);
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(result) };
  } catch (error) {
    console.error(error);
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(fail(error)) };
  }
};
