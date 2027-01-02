// ===== AAB shared menu: settings =====
// Paste the Apps Script Web App URL (ends with /exec) between the quotes.
// Keep this file when you replace index.html or menu.js, so the link is never lost.
window.AAB_MENU_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbywy5wJgDhZCgUyHFX1mvjYK-cOrh02SAeeHynazzYEXGPvaEEHm82o3m5XwcLWdfgn/exec',
  HOME_URL: 'https://alangudiaachibriyani.github.io/',

  // Used only when a device has never loaded the menu and the sheet cannot be reached.
  // Day to day changes are made in the sheet AAB_Menu_DB, not here.
  BACKUP: [
    { menu: 'Accounts', sub: 'Expense', name: 'Expense Entry', link: 'https://alangudiaachibriyani.github.io/expense-tracker/index.html' },
    { menu: 'Accounts', sub: 'Expense', name: 'Expense Report', link: 'https://alangudiaachibriyani.github.io/expense-tracker/expense_report.html' },
    { menu: 'Accounts', sub: '', name: 'Cash Flow', link: 'https://alangudiaachibriyani.github.io/CashFlow/' },
    { menu: 'Accounts', sub: 'Assets', name: 'Assets', link: 'https://alangudiaachibriyani.github.io/Management/assets.html' },
    { menu: 'Accounts', sub: 'Assets', name: 'Asset Report', link: 'https://alangudiaachibriyani.github.io/Management/assets.html#people' },
    { menu: 'Purchase', sub: '', name: 'Market Prices', link: 'https://alangudiaachibriyani.github.io/Management/prices.html' },
    { menu: 'Purchase', sub: '', name: 'Inventory', link: 'https://alangudiaachibriyani.github.io/Management/inventory.html' },
    { menu: 'Sales', sub: '', name: 'Estimates', link: 'https://alangudiaachibriyani.github.io/estimates/index.html' },
    { menu: 'Sales', sub: '', name: 'Daily Sales Entry', link: 'https://forms.gle/F1XwA8oDdvS88gXA6', newTab: true },
    { menu: 'Sales', sub: '', name: 'Other Income Entry', link: 'https://forms.gle/aVzQKTsR8W1DXAZS8', newTab: true },
    { menu: 'Sales', sub: 'Reports', name: 'Daily Sales Report', link: 'https://datastudio.google.com/reporting/05c65c85-ddc0-4c8a-98b4-4124ef702b00', newTab: true },
    { menu: 'Sales', sub: 'Reports', name: 'Overall Income', link: 'https://datastudio.google.com/reporting/8df44164-974f-436d-bb67-5802fed0b47f', newTab: true },
    { menu: 'Sales', sub: 'Reports', name: 'Sales vs Demand', link: 'https://alangudiaachibriyani.github.io/alangudi-production-dashboard/' },
    { menu: 'Sales', sub: 'Reports', name: 'Sell-out Forecast', link: 'https://alangudiaachibriyani.github.io/Management/sellout.html' },
    { menu: 'Tasks & Time', sub: '', name: 'Tickets', link: 'https://alangudiaachibriyani.github.io/Task/v2/tasks.html' },
    { menu: 'Tasks & Time', sub: '', name: 'Timesheet', link: 'https://alangudiaachibriyani.github.io/Management/timesheet.html' },
    { menu: 'Tasks & Time', sub: '', name: 'Timesheet Dashboard', link: 'https://alangudiaachibriyani.github.io/Management/timesheet_dashboard.html' },
    { menu: 'Marketing', sub: '', name: 'Instagram Video Performance', link: 'https://alangudiaachibriyani.github.io/Task/AAB_Video_Performance_Tracker.html' },
    { menu: 'Management', sub: '', name: 'Profit & Loss', link: 'https://alangudiaachibriyani.github.io/Management/profit_loss.html' }
  ]
};
