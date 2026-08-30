import re

with open('components/CompareAnalysesView.tsx', 'r') as f:
    content = f.read()

content = re.sub(r'new Date\(Date\.now\(\) - 3600000 \* 24\)\.toISOString\(\)', "'2026-08-29T12:00:00.000Z'", content)
content = re.sub(r'new Date\(Date\.now\(\) - 3600000 \* 12\)\.toISOString\(\)', "'2026-08-29T24:00:00.000Z'", content)

with open('components/CompareAnalysesView.tsx', 'w') as f:
    f.write(content)
print("Replaced CompareAnalysesView successfully.")
