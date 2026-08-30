import re

with open('components/DailyTicketsView.tsx', 'r') as f:
    content = f.read()

old_block = """  const [selectedDate, setSelectedDate] = useState<string>(() => new Date().toISOString().slice(0, 10));"""

new_block = """  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    setSelectedDate(new Date().toISOString().slice(0, 10));
  }, []);"""

if old_block in content:
    content = content.replace(old_block, new_block)
    # Check if useEffect is imported
    if "import React, { useState" in content and "useEffect" not in content.split('\n')[0]:
        content = content.replace("import React, { useState", "import React, { useState, useEffect")
    
    with open('components/DailyTicketsView.tsx', 'w') as f:
        f.write(content)
    print("Replaced DailyTicketsView successfully.")
else:
    print("Block not found in DailyTicketsView.")
