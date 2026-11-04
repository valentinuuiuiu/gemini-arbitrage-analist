import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from "next/server";
import {
  getAutonomousCronConfig,
  updateAutonomousCronConfig,
  getRecentAutonomousCycleLogs,
  getPredictionOutcomes,
  getAccuracyStats,
} from '@/lib/db';
import {
  executeAutonomousCycle,
  runFastAutonomousSimulation,
  getBookmakerMarketEdges,
} from '@/lib/autonomous-engine';

export async function GET(req: NextRequest) {
  try {
    const config = await getAutonomousCronConfig();
    const recentLogs = await getRecentAutonomousCycleLogs(15);
    const bookmakerEdges = await getBookmakerMarketEdges();
    const accuracyStats = await getAccuracyStats();
    const recentOutcomes = await getPredictionOutcomes(15);

    return NextResponse.json({
      success: true,
      data: {
        config,
        recentLogs,
        bookmakerEdges,
        accuracyStats,
        recentOutcomes,
      },
    });
  } catch (error) {
    console.error('Error in /api/cron/autonomous GET:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Eroare la preluarea stării motorului autonom.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const { action, configUpdate, matchesCount } = body;

    if (action === 'trigger_cycle') {
      const cycleLog = await executeAutonomousCycle('MANUAL_TRIGGER');
      const updatedConfig = await getAutonomousCronConfig();
      const recentLogs = await getRecentAutonomousCycleLogs(15);
      const accuracyStats = await getAccuracyStats();

      return NextResponse.json({
        success: true,
        message: 'Ciclu autonom executat cu succes!',
        data: {
          cycleLog,
          config: updatedConfig,
          recentLogs,
          accuracyStats,
        },
      });
    }

    if (action === 'fast_simulation') {
      const simulation = await runFastAutonomousSimulation(Number(matchesCount) || 6);
      const updatedConfig = await getAutonomousCronConfig();
      const recentLogs = await getRecentAutonomousCycleLogs(15);
      const accuracyStats = await getAccuracyStats();

      return NextResponse.json({
        success: true,
        message: 'Simulare rapidă de învățare & auto-calibrare finalizată!',
        data: {
          simulation,
          config: updatedConfig,
          recentLogs,
          accuracyStats,
        },
      });
    }

    if (action === 'update_config') {
      if (!configUpdate) {
        return NextResponse.json(
          { success: false, error: 'Configurația este obligatorie.' },
          { status: 400 }
        );
      }
      const updated = await updateAutonomousCronConfig(configUpdate);
      return NextResponse.json({
        success: true,
        message: 'Configurația motorului autonom a fost actualizată.',
        data: { config: updated },
      });
    }

    return NextResponse.json(
      { success: false, error: 'Acțiune invalidă.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in /api/cron/autonomous POST:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Eroare la procesarea comenzii autonome.' },
      { status: 500 }
    );
  }
}
