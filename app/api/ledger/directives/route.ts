import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import {
  getGemmaDirectives,
  saveGemmaDirective,
  toggleGemmaDirective,
  deleteGemmaDirective,
} from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const onlyActive = searchParams.get('active') === 'true';
    const directives = await getGemmaDirectives(onlyActive);

    return NextResponse.json({
      success: true,
      directives,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la preluarea directivelor Gemma-Ledger.',
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: body } = await safeParseRequestBody(req);

    if (body.action === 'toggle') {
      const { id, isActive } = body;
      if (!id) {
        return NextResponse.json({ success: false, error: 'ID-ul este obligatoriu.' }, { status: 400 });
      }
      await toggleGemmaDirective(id, Boolean(isActive));
      return NextResponse.json({ success: true, message: 'Status directivă actualizat.' });
    }

    if (body.action === 'delete') {
      const { id } = body;
      if (!id) {
        return NextResponse.json({ success: false, error: 'ID-ul este obligatoriu.' }, { status: 400 });
      }
      await deleteGemmaDirective(id);
      return NextResponse.json({ success: true, message: 'Directivă ștearsă.' });
    }

    const saved = await saveGemmaDirective(body);
    return NextResponse.json({
      success: true,
      directive: saved,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: (error as Error).message || 'Eroare la salvarea directivei.',
      },
      { status: 500 }
    );
  }
}
