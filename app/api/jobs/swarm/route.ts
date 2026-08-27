import { NextRequest, NextResponse } from 'next/server';
import { getLongJobById, getRecentLongJobs } from '@/lib/db';
import { startBackgroundSwarmJob } from '@/lib/swarm-runner';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get('id');

    if (jobId) {
      const job = await getLongJobById(jobId);
      if (!job) {
        return NextResponse.json({ success: false, error: 'Job negăsit' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: job });
    }

    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const jobs = await getRecentLongJobs(limit);
    return NextResponse.json({ success: true, data: jobs });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const jobType = body.type || 'DAILY_TICKETS_GENERATION';

    const job = await startBackgroundSwarmJob(jobType, {
      title: body.title,
      targetLeague: body.targetLeague,
      targetDate: body.targetDate,
      customRouterConfig: body.customRouterConfig,
    });

    return NextResponse.json({
      success: true,
      message: 'Background swarm job pornit cu succes.',
      data: job,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
