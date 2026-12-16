# Africa B2B KPI Dashboard

Run it
- Double-click `index.html` (uses `data.js`, which bundles the CSVs), or serve the folder (`python -m http.server`) to read `data/*.csv` live.
- After editing a CSV in double-click mode, run `python build_data.py` to refresh `data.js`.

Monthly Target/Actual input (`data/monthly.csv`)
- Columns: Country, Month (YYYY-MM), Metric, Target, Actual. Metrics: Active Portfolio EoM (Base), Sales (New Acquisition), Total Subscription Revenue (Revenue).
- Upload also accepts the three blocks exactly as pasted (Base / New Acquisition / Revenue, each with Month, Target, Actual and months Jan, Feb...). Months without a year take the year of the latest date in the Daily Movement data.
- Gives monthly targets for any month, prior month actuals, and year to date (calendar year, January onwards: Sales are added up, Active Portfolio uses the current month). Revenue YTD and anything missing still come from `kpi.csv`.

Where the numbers come from
- Actuals: the Daily Movement report (`data/daily_movement.csv`). Per month the last available day is used:
  Sales = TotalNewEnables, Inactive Renewals = TotalReconnects, Churn = TotalDisconnects,
  Active Portfolio EoM = ClosingBalance, Monthly Growth = ClosingBalance - OpeningBalance.
  Prior month and prior year use the same rows one month and twelve months earlier.
  Year to date comes from the monthly file (see above); `kpi.csv` is used where it cannot be worked out.
- Targets, revenue and any other KPI: `data/kpi.csv` (Metric, MTDTarget, YTDTarget, and MTDActual/YTDActual for metrics the daily report does not cover, such as revenue).
- Priority: figures in `kpi.csv` (the Tracker) win where they exist; the Daily Movement and monthly files fill the rest (other months, prior month, prior year). Set `actualsFrom:'daily'` in `config.js` to let the Daily Movement report win instead.

Daily Movement upload (the report layout as it is)
- Columns: ActualDate, OpeningBalance, TotalNewEnables, TotalNewNews, TotalReconnects, TotalDisconnects, UpGrades, DownGrades, ClosingBalance. Country is optional (defaults to `defaultCountry` in `config.js`).
- Accepts CSV, tab, semicolon or space separated text (.csv, .tsv, .txt), including text copied from the report. Rows that do not start with a date are ignored.

Other files
- `data/kpi.csv`: Month (YYYY-MM), Country, Cluster, Metric, MTDTarget, MTDActual, YTDTarget, YTDActual, PriorMonth, PriorYear
- `data/mix.csv`: Month, Country, Product, Share (percent)

Scaling: add rows for more countries, months or KPIs. Filters build themselves. Edit `config.js` for KPI settings, cards, the bridge chart, or to point `sources` at an API that returns the same columns.
