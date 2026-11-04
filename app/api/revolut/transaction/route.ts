import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import {
  executeBetStakeFromVault,
  getBankrollTransactions,
  recordBankrollTransaction,
  settleBetPayoutToVault,
  transferProfitToProtectedVault,
} from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : 50;
    const transactions = await getBankrollTransactions(limit);

    return NextResponse.json({
      success: true,
      transactions,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la preluarea tranzacțiilor.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const { action } = body;

    if (action === 'stake') {
      const { vaultId, amountRon, ticketId, matchTitle } = body;
      if (!vaultId || !amountRon || amountRon <= 0) {
        return NextResponse.json(
          { success: false, error: 'vaultId și suma în RON sunt obligatorii.' },
          { status: 400 }
        );
      }

      const result = await executeBetStakeFromVault(vaultId, Number(amountRon), ticketId, matchTitle);
      return NextResponse.json({
        success: true,
        data: result,
        message: `Miza de ${amountRon} RON a fost debitată din ${result.vault.name}.`,
      });
    }

    if (action === 'settle_payout') {
      const { vaultId, stakeRon, odds, isWin, ticketId, matchTitle } = body;
      if (!vaultId || !stakeRon || !odds) {
        return NextResponse.json(
          { success: false, error: 'Date incomplete pentru decontarea biletului.' },
          { status: 400 }
        );
      }

      const result = await settleBetPayoutToVault(
        vaultId,
        Number(stakeRon),
        Number(odds),
        Boolean(isWin),
        ticketId,
        matchTitle
      );

      return NextResponse.json({
        success: true,
        data: result,
        message: isWin
          ? `Câștig creditat în ${result.vault.name}: +${(Number(stakeRon) * Number(odds)).toFixed(2)} RON.`
          : `Decontare încheiată pentru ${result.vault.name}.`,
      });
    }

    if (action === 'lock_profit') {
      const { fromVaultId, amountRon } = body;
      if (!fromVaultId || !amountRon || amountRon <= 0) {
        return NextResponse.json(
          { success: false, error: 'fromVaultId și amountRon sunt obligatorii.' },
          { status: 400 }
        );
      }

      const result = await transferProfitToProtectedVault(fromVaultId, Number(amountRon));
      return NextResponse.json({
        success: true,
        message: result.message,
      });
    }

    // Default custom manual transaction
    const tx = await recordBankrollTransaction(body);
    return NextResponse.json({
      success: true,
      transaction: tx,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la procesarea tranzacției Revolut.',
      },
      { status: 500 }
    );
  }
}
