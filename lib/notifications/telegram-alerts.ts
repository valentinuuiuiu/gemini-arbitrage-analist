export interface ArbitrageAlert {
  matchTitle: string;
  market: string;
  bestBookmaker: string;
  odds: number;
  modelProbability: number;
  calculatedValueEdge: number;
  ticketLink?: string;
}

export async function sendArbitrageAlert(alert: ArbitrageAlert): Promise<boolean> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.error("Telegram bot token or chat ID is missing.");
    return false;
  }

  const message = `🚨 *Arbitrage Alert* 🚨\n\n` +
    `⚽ *Match*: ${alert.matchTitle}\n` +
    `🎯 *Market*: ${alert.market}\n` +
    `🏦 *Best Bookmaker*: ${alert.bestBookmaker}\n` +
    `📈 *Odds*: ${alert.odds}\n` +
    `🧠 *Model Probability*: ${alert.modelProbability}%\n` +
    `🔥 *Calculated Value Edge*: ${alert.calculatedValueEdge}%\n` +
    (alert.ticketLink ? `\n🔗 [Direct Link to Ticket](${alert.ticketLink})` : '');

  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
      }),
    });

    if (!response.ok) {
      console.error('Failed to send Telegram alert:', await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error sending Telegram alert:', error);
    return false;
  }
}
