/**
 * POST /api/mcp — MCP server (JSON-RPC 2.0) on the Phase 2 audit contract.
 * Tools return the AuditResult JSON as text content. Audit tool calls count
 * against the same per-IP quota as /api/audit (2/min + 10/hour); protocol
 * methods (initialize, tools/list, ping) do not.
 */
import { NextResponse } from 'next/server';
import { runAudit } from '@/lib/audit/index';
import { AuditGuardError, AuditUnreachableError } from '@/lib/audit/guard';
import { clientIp, consumeAuditQuota } from '@/lib/audit/rate-limit';
import type { CategoryId } from '@/lib/audit/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Expose-Headers': 'Content-Type, Retry-After',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

const MCP_TOOLS = [
  {
    name: 'whoisalfaz_audit_website',
    description:
      'Audit a website: Performance (PageSpeed lab data when available), SEO Basics, AI Readiness ' +
      '(AI crawler access in robots.txt, JSON-LD, llms.txt), Crawlability and Security. ' +
      'Returns a scored AuditResult with structured findings and a ranked fix list.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'The URL to audit (e.g. https://example.com)' },
      },
      required: ['url'],
    },
  },
  {
    name: 'whoisalfaz_check_security',
    description:
      'Check HTTPS, TLS certificate expiry, security headers, mixed content and caching headers. ' +
      'Returns the Security category of the AuditResult.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'The URL to inspect' },
      },
      required: ['url'],
    },
  },
  {
    name: 'whoisalfaz_check_performance',
    description:
      'Check mobile performance via Google PageSpeed lab data, with a labelled server-response ' +
      'fallback when PageSpeed does not answer. Returns the Performance category of the AuditResult.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'The URL to test' },
      },
      required: ['url'],
    },
  },
];

const TOOL_CATEGORIES: Record<string, CategoryId[] | undefined> = {
  whoisalfaz_audit_website: undefined,
  whoisalfaz_check_security: ['security'],
  whoisalfaz_check_performance: ['performance'],
};

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

function rpcError(id: JsonRpcRequest['id'], code: number, message: string, status = 400) {
  return NextResponse.json(
    { jsonrpc: '2.0', id: id ?? null, error: { code, message } },
    { status, headers: corsHeaders },
  );
}

export async function POST(request: Request) {
  let reqBody: JsonRpcRequest;
  try {
    reqBody = (await request.json()) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, 'Parse error: Invalid JSON payload');
  }
  if (!reqBody || typeof reqBody !== 'object' || Array.isArray(reqBody)) {
    return rpcError(null, -32600, 'Invalid Request: Expected a JSON-RPC 2.0 object');
  }
  const { id = null, method, params } = reqBody;
  if (!method || typeof method !== 'string') {
    return rpcError(id, -32600, 'Invalid Request: "method" must be a string');
  }

  try {
    switch (method) {
      case 'initialize':
        return NextResponse.json(
          {
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: { tools: {} },
              serverInfo: { name: 'whoisalfaz-seo-auditor', version: '2.0.0' },
            },
          },
          { headers: corsHeaders },
        );
      case 'notifications/initialized':
      case 'ping':
        return NextResponse.json({ jsonrpc: '2.0', id, result: {} }, { headers: corsHeaders });
      case 'tools/list':
        return NextResponse.json(
          { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } },
          { headers: corsHeaders },
        );
      case 'tools/call': {
        const toolName = (params as { name?: string })?.name;
        const toolArgs = (params as { arguments?: { url?: string } })?.arguments;
        if (!toolName || typeof toolName !== 'string') {
          return rpcError(id, -32602, "Invalid params: 'name' is required");
        }
        if (!MCP_TOOLS.some((t) => t.name === toolName)) {
          return rpcError(id, -32601, `Tool not found: ${toolName}`);
        }
        if (!toolArgs?.url || typeof toolArgs.url !== 'string') {
          return rpcError(id, -32602, "Invalid params: 'url' argument is required");
        }

        const quota = await consumeAuditQuota(clientIp(request));
        if (!quota.allowed) {
          return NextResponse.json(
            {
              jsonrpc: '2.0',
              id,
              error: {
                code: -32000,
                message: `Rate limit: too many audits from this connection. Retry in about ${quota.retryAfterSeconds ?? 60} seconds.`,
              },
            },
            {
              status: 429,
              headers: { ...corsHeaders, 'Retry-After': String(quota.retryAfterSeconds ?? 60) },
            },
          );
        }

        try {
          const result = await runAudit(toolArgs.url, {
            onlyCategories: TOOL_CATEGORIES[toolName],
          });
          return NextResponse.json(
            {
              jsonrpc: '2.0',
              id,
              result: {
                content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
              },
            },
            { headers: corsHeaders },
          );
        } catch (err) {
          if (err instanceof AuditGuardError) return rpcError(id, -32602, err.message);
          if (err instanceof AuditUnreachableError) return rpcError(id, -32001, err.message, 502);
          throw err;
        }
      }
      default:
        return rpcError(id, -32601, `Method not found: ${method}`);
    }
  } catch (error) {
    console.error('[MCP] Server error:', error);
    return rpcError(id, -32603, 'Internal server error', 500);
  }
}
