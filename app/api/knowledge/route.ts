import { safeParseRequestBody } from '@/app/applet/lib/api-helper';
import { NextRequest, NextResponse } from 'next/server';
import {
  getKnowledgeDocs,
  saveKnowledgeDoc,
  toggleKnowledgeDoc,
  deleteKnowledgeDoc,
} from '@/lib/db';

export async function GET() {
  try {
    const docs = await getKnowledgeDocs();
    return NextResponse.json({ success: true, data: docs });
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

    if (body.action === 'toggle') {
      if (!body.id) {
        return NextResponse.json({ success: false, error: 'ID lipsă' }, { status: 400 });
      }
      await toggleKnowledgeDoc(body.id, Boolean(body.isActive));
      return NextResponse.json({ success: true, message: 'Status actualizat' });
    }

    if (!body.title || !body.content) {
      return NextResponse.json(
        { success: false, error: 'Titlul și conținutul sunt obligatorii' },
        { status: 400 }
      );
    }

    const saved = await saveKnowledgeDoc({
      id: body.id,
      title: body.title,
      category: body.category || 'general',
      tags: Array.isArray(body.tags) ? body.tags : [],
      content: body.content,
      isActive: body.isActive !== false,
      sourceNote: body.sourceNote || 'Adăugat de analist',
    });

    return NextResponse.json({ success: true, data: saved });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'ID lipsă' }, { status: 400 });
    }

    await deleteKnowledgeDoc(id);
    return NextResponse.json({ success: true, message: 'Document șters cu succes' });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
