import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, chatId, text, webhookUrl, matchTitle, recommendation, odds, bookmaker, confidence, xG, rationale } = body;

    const botToken = token || process.env.TELEGRAM_BOT_TOKEN;
    const targetChatId = chatId || process.env.TELEGRAM_CHAT_ID;
    const directWebhook = webhookUrl || process.env.TELEGRAM_WEBHOOK_URL;

    // Generate formatted text if not explicitly provided
    let messageText = text;
    if (!messageText && matchTitle) {
      messageText = `🟡 *TRADE-NEXUS AgentX | Semnal Fotbal* 🟡\n` +
        `🛡️ *Gemma-Ledger Calibrated Signal*\n\n` +
        `⚽ *Meci:* ${matchTitle}\n` +
        `🎯 *Pronostic Principal:* ${recommendation || 'Peste 2.5 Goluri'}\n` +
        `💰 *Cotă:* \`${odds || '1.85'}\` (${bookmaker || 'Superbet / Casa Pariurilor'})\n` +
        `📊 *Încredere Swarm:* ${confidence || 85}%\n` +
        (xG ? `📈 *xG Estimare:* ${xG}\n` : '') +
        (rationale ? `🧠 *Argumentare:* ${rationale}\n\n` : '\n') +
        `⚡ *Operatori România:* Superbet • Casa Pariurilor • Unibet\n` +
        `🤖 *Swarm Agents:* Quant xG, Tactical Modeler, Corners, Referee & Gemma-Ledger`;
    }

    if (!messageText) {
      return NextResponse.json(
        { success: false, error: 'Lipsește textul mesajului sau datele analizei de trimis.' },
        { status: 400 }
      );
    }

    // Mode 1: Direct Webhook Endpoint
    if (directWebhook) {
      const webhookRes = await fetch(directWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: messageText,
          chat_id: targetChatId,
          parse_mode: 'Markdown',
          payload: body,
          source: 'Gemma-Claw AgentX Trade-Nexus',
        }),
      });

      if (!webhookRes.ok) {
        const errorText = await webhookRes.text().catch(() => 'Eroare necunoscută webhook');
        return NextResponse.json(
          { success: false, error: `Webhook error (${webhookRes.status}): ${errorText}` },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Trimis cu succes prin Webhook Telegram!',
        mode: 'webhook',
      });
    }

    // Mode 2: Standard Telegram Bot API
    if (!botToken || !targetChatId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Configurați Bot Token & Chat ID sau introduceți un Webhook URL valid.',
          previewText: messageText,
        },
        { status: 400 }
      );
    }

    const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: targetChatId,
        text: messageText,
        parse_mode: 'Markdown',
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      return NextResponse.json(
        {
          success: false,
          error: data.description || 'Eroare la comunicarea cu API-ul Telegram.',
          previewText: messageText,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      result: data.result,
      message: 'Trimis cu succes pe canalul / chat-ul Telegram!',
      mode: 'bot_api',
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Eroare internă server' },
      { status: 500 }
    );
  }
}
