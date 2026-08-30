import glob, re

files = glob.glob('app/api/**/route.ts', recursive=True)

for filepath in files:
    with open(filepath, 'r') as f:
        content = f.read()

    if 'export async function POST' not in content:
        continue

    # Skip files we already updated with safeParseRequestBody
    if 'safeParseRequestBody' in content:
        continue

    modified = False

    # Check for direct await req.json() calls in POST
    # Pattern 1: const body = await req.json(); or const { ... } = await req.json();
    if 'await req.json()' in content or 'await req.json().catch' in content:
        # Import safeParseRequestBody if not present
        if "from '@/lib/api-helper'" not in content:
            content = "import { safeParseRequestBody } from '@/lib/api-helper';\n" + content

        # Replace const { x, y } = await req.json(); pattern
        content = re.sub(
            r'const\s+\{([^}]+)\}\s*=\s*await\s+req\.json\(\)\s*;',
            r'const { data: _jsonBody } = await safeParseRequestBody(req);\n    const {\1} = _jsonBody || {};',
            content
        )

        # Replace const body = await req.json().catch(...);
        content = re.sub(
            r'const\s+(\w+)\s*=\s*await\s+req\.json\(\)\.catch\([^)]*\)\s*;',
            r'const { data: \1 } = await safeParseRequestBody(req);',
            content
        )

        # Replace const body = await req.json();
        content = re.sub(
            r'const\s+(\w+)\s*=\s*await\s+req\.json\(\)\s*;',
            r'const { data: \1 } = await safeParseRequestBody(req);',
            content
        )

        modified = True

    if modified:
        with open(filepath, 'w') as f:
            f.write(content)
        print(f"Updated {filepath}")

