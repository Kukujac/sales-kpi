/* Edit this file to change KPIs, cards, the bridge chart or where data is loaded from.
   Any Metric found in data/kpi.csv but not listed here is still shown, using default settings. */
window.CONFIG={
 actualsFrom:'kpi', /* 'kpi' = figures in kpi.csv (the Tracker) win, the daily and monthly files fill what it lacks; 'daily' = the Daily Movement report wins */
 defaultCountry:'Ghana', /* used when an uploaded Daily Movement file has no Country column */
 sources:{kpi:'data/kpi.csv',mon:'data/monthly.csv',daily:'data/daily_movement.csv',mix:'data/mix.csv'}, /* URLs can be API endpoints that return the same CSV */
 aliases:{base:'Active Portfolio EoM','new acquisition':'Sales',revenue:'Total Subscription Revenue'}, /* names used in the monthly Target/Actual blocks */
 metrics:[ /* ytd: 'sum' adds the months of the year, 'last' uses the current month, none keeps kpi.csv */ /* inv: lower is better · nm: no achievement ratio · usd: currency */
  {id:'Sales',ytd:'sum'},{id:'Inactive Renewals'},{id:'Churn',inv:1},{id:'Active Portfolio EoM',ytd:'last'},
  {id:'Monthly Growth',nm:1},{id:'Total Subscription Revenue',usd:1}],
 cards:[
  {m:'Active Portfolio EoM',t:'Active portfolio EoM',open:1},{m:'Sales',t:'Sales (MTD)'},{m:'Inactive Renewals',t:'Inactive renewals (MTD)'},
  {m:'Churn',t:'Churn (MTD)'},{m:'Total Subscription Revenue',t:'Subscription revenue (MTD)'},{m:'Monthly Growth',t:'Monthly growth'}],
 bridge:{open:'Active Portfolio EoM',add:['Sales','Inactive Renewals'],sub:['Churn'],close:'Active Portfolio EoM'}
};
