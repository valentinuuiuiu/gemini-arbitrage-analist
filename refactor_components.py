import glob, re

target_files = [
    'components/AccuracyStatsView.tsx',
    'components/AutonomousCronView.tsx',
    'components/GemmaLedgerView.tsx',
    'components/KnowledgeVaultView.tsx',
    'components/RevolutBankrollView.tsx',
    'components/SwarmDriftMonitor.tsx',
    'components/SwarmJobsView.tsx',
    'components/DailyTicketsView.tsx',
]

for filepath in target_files:
    try:
        with open(filepath, 'r') as f:
            content = f.read()
    except FileNotFoundError:
        continue

    if "from '@/lib/api-helper'" not in content:
        # Add import at top
        if content.startswith("'use client';"):
            content = content.replace("'use client';", "'use client';\n\nimport { safeParseJsonResponse } from '@/lib/api-helper';", 1)
        else:
            content = "import { safeParseJsonResponse } from '@/lib/api-helper';\n" + content

    # Replace `.then((r) => r.json())` or `.then(r => r.json())`
    content = re.sub(
        r'\.then\(\s*\(?(\w+)\)?\s*=>\s*\1\.json\(\)\s*\)',
        r'.then((\1) => safeParseJsonResponse(\1)).then((_parsed) => _parsed.data || {})',
        content
    )

    # Replace `const json = await res.json();`
    content = re.sub(
        r'const\s+(\w+)\s*=\s*await\s+res\.json\(\)\s*;',
        r'const _parsed = await safeParseJsonResponse(res);\n      const \1 = _parsed.data || {};',
        content
    )

    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Refactored {filepath}")

