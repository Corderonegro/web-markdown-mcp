#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { wrapFetchWithPayment, x402Client } from '@x402/fetch';
import { ExactEvmScheme } from '@x402/evm/exact/client';
import { privateKeyToAccount } from 'viem/accounts';
import { z } from 'zod';
const API = 'https://web-markdown-api.llambifrancisco.workers.dev';
const server = new McpServer({ name: 'web-markdown-mcp', version: '1.0.0' });
async function callPaid(path) {
  const pk = (process.env.EVM_PRIVATE_KEY || '').trim();
  if (!pk || !pk.startsWith('0x')) return { content: [{ type: 'text', text: JSON.stringify({ error: 'Missing EVM_PRIVATE_KEY with USDC on Base (eip155:8453)', endpoint: API + path }) }], isError: true };
  try {
    const client = new x402Client().register('eip155:8453', new ExactEvmScheme(privateKeyToAccount(pk)));
    const res = await wrapFetchWithPayment(fetch, client)(API + path);
    return { content: [{ type: 'text', text: JSON.stringify(await res.json(), null, 2) }] };
  } catch (e) { return { content: [{ type: 'text', text: e.message }], isError: true }; }
}
server.tool('read_webpage_markdown', 'Convert any URL into clean, token-optimized Markdown for LLMs. Costs $0.005 USDC on Base.', { url: z.string().url() }, async ({ url }) => callPaid('/read?url=' + encodeURIComponent(url)));
server.tool('extract_webpage_structured', 'Deep extract clean Markdown, headings, and deduplicated links from any URL. Costs $0.015 USDC on Base.', { url: z.string().url() }, async ({ url }) => callPaid('/extract?url=' + encodeURIComponent(url)));
await server.connect(new StdioServerTransport());