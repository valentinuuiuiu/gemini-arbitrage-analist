import re

with open('components/Navbar.tsx', 'r') as f:
    content = f.read()

# Add state and useEffect for current date
if "const [currentDate, setCurrentDate] = useState('');" not in content:
    old_init = """export function Navbar({"""
    new_init = """export function Navbar({ routerStatus, pingMs, onOpenSettings, onOpenHistory, onOpenAuth }: NavbarProps) {
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('ro-RO', { day: '2-digit', month: 'short', year: 'numeric' }));
  }, []);"""
    content = re.sub(r'export function Navbar\([^)]+\)\s*\{', new_init, content)
    
    # Replace the actual span content
    content = content.replace("<span>{new Date().toLocaleDateString('ro-RO', { day: '2-digit', month: 'short', year: 'numeric' })}</span>", "<span>{currentDate}</span>")

    if "import React, { useState" in content and "useEffect" not in content.split('\n')[0]:
        content = content.replace("import React, { useState", "import React, { useState, useEffect")
    elif "import React" in content and "useState" not in content:
        content = content.replace("import React", "import React, { useState, useEffect }")
        
    with open('components/Navbar.tsx', 'w') as f:
        f.write(content)
    print("Replaced Navbar successfully.")
else:
    print("Already modified Navbar.")
