import re

with open('components/MatchForm.tsx', 'r') as f:
    content = f.read()

old_block = """  const [date, setDate] = useState(
    () => initialData.date || `${new Date().toISOString().slice(0, 10)} 20:30`
  );"""

new_block = """  const [date, setDate] = useState(initialData.date || '');

  useEffect(() => {
    if (!initialData.date) {
      setDate(`${new Date().toISOString().slice(0, 10)} 20:30`);
    }
  }, [initialData.date]);"""

if old_block in content:
    content = content.replace(old_block, new_block)
    
    if "import React, { useState" in content and "useEffect" not in content.split('\n')[0]:
        content = content.replace("import React, { useState", "import React, { useState, useEffect")
        
    with open('components/MatchForm.tsx', 'w') as f:
        f.write(content)
    print("Replaced MatchForm successfully.")
else:
    print("Block not found in MatchForm.")
