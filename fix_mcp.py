import re

with open('components/McpAgentView.tsx', 'r') as f:
    content = f.read()

old_block = """  const mcpWebhookUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/mcp/sync` : '';"""

new_block = """  const [mcpWebhookUrl, setMcpWebhookUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setMcpWebhookUrl(`${window.location.origin}/api/mcp/sync`);
    }
  }, []);"""

if old_block in content:
    content = content.replace(old_block, new_block)
    with open('components/McpAgentView.tsx', 'w') as f:
        f.write(content)
    print("Replaced McpAgentView successfully.")
else:
    print("Block not found in McpAgentView.")
