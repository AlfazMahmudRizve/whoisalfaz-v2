import { NextResponse } from 'next/server';

export const BASE_AGENT_CORS_HEADERS: Readonly<Record<string, string>> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export function corsPreflightResponse(
  extraHeaders?: Record<string, string>,
): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...BASE_AGENT_CORS_HEADERS,
      ...extraHeaders,
    },
  });
}
