import re

with open('components/CompareAnalysesView.tsx', 'r') as f:
    content = f.read()

content = content.replace("savedAt: new Date().toISOString(),", "savedAt: currentAnalysis.result.generatedAt || '',")

with open('components/CompareAnalysesView.tsx', 'w') as f:
    f.write(content)
print("Replaced CompareAnalysesView 2 successfully.")
