import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from "next/server";
import {
  computeRealTimeDriftMetrics,
  executeAutoCalibrationSequence,
  injectSimulatedDriftTest,
} from '@/lib/drift-monitor';
import { saveDriftMonitorConfig, getDriftMonitorConfig } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const thresholdParam = searchParams.get('threshold');
    const customThreshold = thresholdParam ? Number(thresholdParam) : undefined;

    const metrics = await computeRealTimeDriftMetrics(customThreshold);

    // If auto-calibration is enabled and accuracy has dropped below threshold
    // and there has been no calibration in the last 5 minutes, automatically trigger it
    if (metrics.config.autoCalibrationEnabled && metrics.driftDetected) {
      const lastCalibTime = metrics.lastCalibrationEvent
        ? new Date(metrics.lastCalibrationEvent.timestamp).getTime()
        : 0;
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

      if (lastCalibTime < fiveMinutesAgo) {
        const autoResult = await executeAutoCalibrationSequence(
          `Auto-Trigger: Acuratețea roiului (${metrics.currentAccuracy}%) a scăzut sub pragul configurat (${metrics.targetThreshold}%).`,
          customThreshold
        );
        return NextResponse.json({
          success: true,
          data: autoResult.metrics,
          autoCalibrated: true,
          calibrationEvent: autoResult.event,
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: metrics,
    });
  } catch (err: unknown) {
    console.error('Error fetching drift monitor metrics:', err);
    return NextResponse.json(
      {
        success: false,
        error: (err as Error).message || 'Failed to fetch drift monitor metrics',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);
    const action = body.action || 'trigger_calibration';

    if (action === 'update_config') {
      const updatedConfig = await saveDriftMonitorConfig({
        minAccuracyThreshold: body.minAccuracyThreshold,
        autoCalibrationEnabled: body.autoCalibrationEnabled,
        rollingWindowSize: body.rollingWindowSize,
        driftSensitivity: body.driftSensitivity,
        maxBrierScoreThreshold: body.maxBrierScoreThreshold,
      });

      const metrics = await computeRealTimeDriftMetrics(updatedConfig.minAccuracyThreshold);
      return NextResponse.json({
        success: true,
        config: updatedConfig,
        data: metrics,
      });
    }

    if (action === 'trigger_calibration') {
      const reason = body.reason || 'Declanșare manuală / monitorizare drift Swarm Dashboard.';
      const forcedThreshold = body.threshold ? Number(body.threshold) : undefined;

      const result = await executeAutoCalibrationSequence(reason, forcedThreshold);
      return NextResponse.json({
        success: true,
        data: result.metrics,
        event: result.event,
        message: 'Secvența de auto-calibrare a fost executată cu succes.',
      });
    }

    if (action === 'simulate_drift') {
      const scenario = body.scenario || 'SYSTEM_DROP';
      const simResult = await injectSimulatedDriftTest(scenario);

      let autoCalibrated = false;
      let calibrationEvent = null;

      // Check if auto-calibration should trigger on this simulated drop
      const cfg = await getDriftMonitorConfig();
      if (cfg.autoCalibrationEnabled && simResult.metrics.driftDetected) {
        const autoResult = await executeAutoCalibrationSequence(
          `Auto-Trigger pe Test Simulativ: Deviație detectată pe scenariul "${scenario}" (${simResult.metrics.currentAccuracy}% vs ${simResult.metrics.targetThreshold}%).`
        );
        autoCalibrated = true;
        calibrationEvent = autoResult.event;
        return NextResponse.json({
          success: true,
          injectedCount: simResult.injectedCount,
          scenarioName: simResult.scenarioName,
          data: autoResult.metrics,
          autoCalibrated,
          calibrationEvent,
        });
      }

      return NextResponse.json({
        success: true,
        injectedCount: simResult.injectedCount,
        scenarioName: simResult.scenarioName,
        data: simResult.metrics,
        autoCalibrated: false,
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: `Acțiune necunoscută: ${action}`,
      },
      { status: 400 }
    );
  } catch (err: unknown) {
    console.error('Error handling drift monitor POST action:', err);
    return NextResponse.json(
      {
        success: false,
        error: (err as Error).message || 'Failed to process drift action',
      },
      { status: 500 }
    );
  }
}
