
with open('ai_monthly_report.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 只替换第一次出现的 "kpi-trend positive" 后面跟着 "↓ 3.4%" 的情况
content = content.replace(
    'kpi-trend positive"&gt;↓ 3.4%',
    'kpi-trend negative"&gt;↓ 3.4%'
)

with open('ai_monthly_report.html', 'w', encoding='utf-8') as f:
    f.write(content)

print('Fixed!')
