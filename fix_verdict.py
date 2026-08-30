import re

with open('components/VerdictCard.tsx', 'r') as f:
    content = f.read()

old_block = """  const [telegramMode, setTelegramMode] = useState<'webhook' | 'bot'>(() =>
    typeof window !== 'undefined' && localStorage.getItem('swarm_tg_mode') === 'webhook' ? 'webhook' : 'webhook'
  );
  const [telegramWebhook, setTelegramWebhook] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('swarm_tg_webhook') || '' : ''
  );
  const [telegramToken, setTelegramToken] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('swarm_tg_token') || '' : ''
  );
  const [telegramChatId, setTelegramChatId] = useState(() =>
    typeof window !== 'undefined' ? localStorage.getItem('swarm_tg_chat') || '' : ''
  );"""

new_block = """  const [telegramMode, setTelegramMode] = useState<'webhook' | 'bot'>('webhook');
  const [telegramWebhook, setTelegramWebhook] = useState('');
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mode = localStorage.getItem('swarm_tg_mode');
      if (mode === 'bot') setTelegramMode('bot');
      const webhook = localStorage.getItem('swarm_tg_webhook');
      if (webhook) setTelegramWebhook(webhook);
      const token = localStorage.getItem('swarm_tg_token');
      if (token) setTelegramToken(token);
      const chat = localStorage.getItem('swarm_tg_chat');
      if (chat) setTelegramChatId(chat);
    }
  }, []);"""

if old_block in content:
    content = content.replace(old_block, new_block)
    with open('components/VerdictCard.tsx', 'w') as f:
        f.write(content)
    print("Replaced successfully.")
else:
    print("Block not found. Please check exact string.")
