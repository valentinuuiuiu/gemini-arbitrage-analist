import { NextRequest, NextResponse } from 'next/server';
import { runGemmaLedgerDiagnosticSuite } from '@/lib/revolut-service';

export async function GET() {
  try {
    const report = await runGemmaLedgerDiagnosticSuite();
    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la rularea diagnosticului Gemma-Ledger.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const report = await runGemmaLedgerDiagnosticSuite();
    return NextResponse.json({
      success: true,
      report,
      message: 'Test complet de diagnostic și auto-corectare Gemma-Ledger finalizat cu succes.',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la executarea testului de diagnostic.',
      },
      { status: 500 }
    );
  }
}
