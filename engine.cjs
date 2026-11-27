const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const fs = require('node:fs');
const path = require('node:path');

async function callEngine(tool, args = {}) {
  const folders = [process.env.QUICKDESK_DIR, 'D:/Program Files/QuickDesk', path.join(process.env.ProgramFiles || '', 'QuickDesk')];
  const command = folders.filter(Boolean).map(dir => path.join(dir, 'quickdesk-mcp.exe')).find(file => fs.existsSync(file));
  if (!command) throw new Error('找不到 QuickDesk。请安装客户端，或用 QUICKDESK_DIR 指定安装目录。');
  const client = new Client({name:'DeskLink', version:'0.1.0'});
  try {
    await client.connect(new StdioClientTransport({command, stderr:'ignore'}), {timeout:8000});
    const result = await client.callTool({name:tool, arguments:args}, undefined, {timeout:15000});
    const value = result.content?.[0]?.text || '';
    if (result.isError || value.startsWith('Error:')) throw new Error(value || '引擎未响应');
    return JSON.parse(value);
  } finally { await client.close(); }
}
module.exports = {callEngine};
