import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import { getBankrollVaults, updateBankrollVault } from '@/lib/db';

export async function GET() {
  try {
    const vaults = await getBankrollVaults();
    const totalBalance = vaults.reduce((acc, v) => acc + v.balanceRon, 0);
    const totalStaked = vaults.reduce((acc, v) => acc + v.activeStakedRon, 0);
    const totalProfit = vaults.reduce((acc, v) => acc + v.totalProfitRon, 0);

    return NextResponse.json({
      success: true,
      vaults,
      summary: {
        totalBalanceRon: Number(totalBalance.toFixed(2)),
        totalStakedRon: Number(totalStaked.toFixed(2)),
        totalProfitRon: Number(totalProfit.toFixed(2)),
        vaultCount: vaults.length,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la preluarea seifurilor Revolut.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const { vaultId, ...updates } = body;

    if (!vaultId) {
      return NextResponse.json(
        { success: false, error: 'vaultId este obligatoriu.' },
        { status: 400 }
      );
    }

    const updated = await updateBankrollVault(vaultId, updates);
    return NextResponse.json({
      success: true,
      vault: updated,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la actualizarea seifului.',
      },
      { status: 500 }
    );
  }
}
