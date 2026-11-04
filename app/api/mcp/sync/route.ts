import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { saveMcpSync, getMcpSyncLogs } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const logs = await getMcpSyncLogs(50);
    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    
    // We expect MCP payloads or standard webhooks from local Git/VSCode
    const agentId = body.agentId || body.sender || 'Local MCP Copilot';
    const commitMessage = body.commitMessage || body.message || 'Sincronizare Context Local (VSCode)';
    const diffContent = body.diffContent || body.diff || body.context || 'Niciun diff furnizat.';
    const status = body.status || 'SYNCED';

    await saveMcpSync({
      agentId,
      commitMessage,
      diffContent,
      status
    });

    return NextResponse.json({
      success: true,
      message: 'MCP Sync integrat cu succes în AI Studio.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
