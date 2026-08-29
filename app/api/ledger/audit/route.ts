import { NextRequest, NextResponse } from 'next/server';
import { runGemmaLedgerSelfCorrectionAudit } from '@/lib/gemma-ledger';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const report = await runGemmaLedgerSelfCorrectionAudit(body.customRouterConfig);

    return NextResponse.json({
      success: true,
      data: report,
      message: 'Auditul Gemma-Ledger a fost executat cu succes. Toți agenții au primit directivele actualizate.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la rularea auditului Gemma-Ledger.',
      },
      { status: 500 }
    );
  }
}
