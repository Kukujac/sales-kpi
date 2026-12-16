"""Optional: bundles the CSVs in data/ into data.js so index.html also works when opened by double-click (file://).
Run after changing a CSV:  python build_data.py   (Not needed if you serve the folder: python -m http.server)"""
import json
out={k:open(f'data/{f}.csv',encoding='utf-8').read() for k,f in [('kpi','kpi'),('daily','daily_movement'),('mix','mix'),('mon','monthly')]}
open('data.js','w',encoding='utf-8').write('window.EMBEDDED='+json.dumps(out)+';\n')
print('data.js written')
