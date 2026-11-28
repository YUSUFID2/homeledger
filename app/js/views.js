// HomeLedger views: each route renders to an HTML string. Pure rendering —
// all clicks, submits and filters are wired in main.js.
//
// Every control here does what it says: the add-transaction form adds, the
// budget inputs save, the goal buttons add funds, the filters filter.

import {
  CATEGORIES, INCOME_CATEGORIES, categoryById, txnsForMonth,
  totalsForMonth, categoryTotals, budgetsForMonth, monthLabel,
  shiftMonth, money, money2,
} from './data.js';

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}`;
}

function progressClass(pct) {
  if (pct > 100) return 'over';
  if (pct >= 80) return 'warn';
  return '';
}

function budgetPill(pct) {
  if (pct > 100) return '<span class="pill over">Over budget</span>';
  if (pct >= 80) return '<span class="pill warn">Near limit</span>';
  return '<span class="pill">On track</span>';
}

function txnRow(t) {
  const cat = categoryById(t.cat);
  const sign = t.kind === 'income' ? '+' : '−';
  return `<div class="txn-row">
    <span class="date">${shortDate(t.date)}</span>
    <span class="desc">${esc(t.desc)}<span class="cat">${esc(cat.name)}</span></span>
    <span class="amt ${t.kind}">${sign}${money2(t.amount)}</span>
    <button class="icon-btn" type="button" data-action="delete-txn" data-id="${t.id}" data-desc="${esc(t.desc)}" aria-label="Delete ${esc(t.desc)}" title="Delete">×</button>
  </div>`;
}

export function renderTxnList(state, ym, filters = {}) {
  const q = (filters.q ?? '').trim().toLowerCase();
  const cat = filters.cat ?? 'all';
  const kind = filters.kind ?? 'all';
  const rows = txnsForMonth(state, ym).filter((t) => {
    if (kind !== 'all' && t.kind !== kind) return false;
    if (cat !== 'all' && t.cat !== cat) return false;
    if (q && !`${t.desc} ${categoryById(t.cat).name}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (rows.length === 0) {
    return `<p class="empty">No transactions match. Try clearing the filters, or add one above.</p>`;
  }
  return rows.map(txnRow).join('');
}

// --- Dashboard ---

export function renderDashboard(state, ym) {
  const totals = totalsForMonth(state, ym);
  const cats = categoryTotals(state, ym).filter((c) => c.spent > 0);
  const budgets = budgetsForMonth(state, ym);
  const budgetRows = CATEGORIES.map((c) => {
    const spent = cats.find((x) => x.id === c.id)?.spent ?? 0;
    const budget = budgets[c.id] ?? 0;
    return { ...c, spent, budget, pct: budget > 0 ? (spent / budget) * 100 : 0 };
  }).sort((a, b) => b.pct - a.pct);
  const recent = txnsForMonth(state, ym).slice(0, 7);
  const savingsRate = totals.income > 0
    ? Math.round((totals.remaining / totals.income) * 100) : 0;

  const legend = cats.map((c) => `<li>
      <span class="dot" style="background:${c.color}"></span>
      <span class="name">${esc(c.name)}</span>
      <span class="pct">${Math.round((c.spent / Math.max(1, totals.spent)) * 100)}%</span>
      <span class="amt">${money2(c.spent)}</span>
    </li>`).join('');

  const budgetBars = budgetRows.slice(0, 5).map((b) => `<div class="bar-row">
      <div class="row-top"><span>${esc(b.name)}${budgetPill(b.pct)}</span>
      <span class="amt">${money2(b.spent)} of ${money2(b.budget)}</span></div>
      <div class="bar"><span class="${progressClass(b.pct)}" style="width:${Math.min(100, b.pct)}%"></span></div>
    </div>`).join('');

  const goalRows = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<div class="bar-row">
      <div class="row-top"><span>${esc(g.name)}${g.saved >= g.target ? '<span class="pill done">Reached</span>' : ''}</span>
      <span class="amt">${money(g.saved)} of ${money(g.target)}</span></div>
      <div class="bar"><span style="width:${pct}%"></span></div>
    </div>`;
  }).join('');

  return `
  <h1>Good evening — here is ${monthLabel(ym)} at a glance</h1>
  <p class="sub">Income, spending, budgets and goals for the month, all in one place.</p>
  <div class="stat-grid">
    <div class="stat"><div class="label">Income</div><div class="value income">${money(totals.income)}</div><div class="note">2 paychecks this month</div></div>
    <div class="stat"><div class="label">Spent</div><div class="value spent">${money(totals.spent)}</div><div class="note">${txnsForMonth(state, ym).filter((t) => t.kind === 'expense').length} expenses</div></div>
    <div class="stat"><div class="label">Left to spend</div><div class="value ${totals.remaining >= 0 ? 'good' : 'spent'}">${money(totals.remaining)}</div><div class="note">Income minus spending</div></div>
    <div class="stat"><div class="label">Savings rate</div><div class="value good">${savingsRate}%</div><div class="note">Of income not spent</div></div>
  </div>
  <div class="grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="split">
        <div class="donut-wrap"><canvas id="donut" style="width:220px;height:220px"></canvas></div>
        <ul class="legend">${legend}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Budgets — closest to the limit</h2>
      ${budgetBars}
      <a class="link-more" href="#/budgets">See all budgets &rsaquo;</a>
    </section>
  </div>
  <div class="grid-2">
    <section class="card">
      <h2>Recent transactions</h2>
      ${recent.map(txnRow).join('') || '<p class="empty">No transactions this month yet.</p>'}
      <a class="link-more" href="#/transactions">See all transactions &rsaquo;</a>
    </section>
    <section class="card">
      <h2>Savings goals</h2>
      ${goalRows}
      <a class="link-more" href="#/goals">Manage goals &rsaquo;</a>
    </section>
  </div>`;
}

// --- Transactions ---

export function renderTransactions(state, ym, defaultDate) {
  const allCats = [...INCOME_CATEGORIES, ...CATEGORIES];
  const catOptions = (list) => list.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const filterCatOptions = `<option value="all">All categories</option>`
    + `<optgroup label="Income">${catOptions(INCOME_CATEGORIES)}</optgroup>`
    + `<optgroup label="Expenses">${catOptions(CATEGORIES)}</optgroup>`;
  const count = txnsForMonth(state, ym).length;
  return `
  <h1>Transactions</h1>
  <p class="sub">Every dollar in and out for ${monthLabel(ym)}. Add one below — it saves instantly in this browser.</p>
  <section class="card">
    <h2>Add a transaction</h2>
    <form class="form" id="add-txn-form">
      <div class="field"><label for="txn-date">Date</label>
        <input id="txn-date" name="date" type="date" value="${defaultDate}" required></div>
      <div class="field grow"><label for="txn-desc">Description</label>
        <input id="txn-desc" name="desc" type="text" placeholder="e.g. Whole Foods Market" maxlength="80" required></div>
      <div class="field"><label for="txn-kind">Type</label>
        <select id="txn-kind" name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      <div class="field"><label for="txn-cat">Category</label>
        <select id="txn-cat" name="cat">${catOptions(CATEGORIES)}</select></div>
      <div class="field"><label for="txn-amount">Amount ($)</label>
        <input id="txn-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <div class="status" id="form-status" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>All transactions</h2>
    <div class="filters">
      <div class="field"><label for="filter-search">Search</label>
        <input id="filter-search" type="search" placeholder="Search description or category"></div>
      <div class="field"><label for="filter-cat">Category</label>
        <select id="filter-cat">${filterCatOptions}</select></div>
      <div class="field"><label for="filter-kind">Type</label>
        <select id="filter-kind"><option value="all">All</option><option value="expense">Expenses</option><option value="income">Income</option></select></div>
    </div>
    <p class="count" id="txn-count">${count} transaction${count === 1 ? '' : 's'} in ${monthLabel(ym)}</p>
    <div id="txn-list">${renderTxnList(state, ym)}</div>
  </section>`;
}

// --- Budgets ---

export function renderBudgets(state, ym) {
  const budgets = budgetsForMonth(state, ym);
  const cats = categoryTotals(state, ym);
  let totalBudget = 0;
  let totalSpent = 0;
  const cards = CATEGORIES.map((c) => {
    const spent = cats.find((x) => x.id === c.id)?.spent ?? 0;
    const budget = budgets[c.id] ?? 0;
    totalBudget += budget;
    totalSpent += spent;
    const pct = budget > 0 ? (spent / budget) * 100 : 0;
    const left = budget - spent;
    const meta = left >= 0
      ? `${money2(left)} left`
      : `${money2(-left)} over budget`;
    return `<div class="budget-card">
      <div class="head"><span class="name"><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:4px;background:${c.color};margin-right:7px"></span>${esc(c.name)}${budgetPill(pct)}</span>
      <span class="spent">${money2(spent)} <span style="color:var(--muted);font-weight:400">/ ${money2(budget)}</span></span></div>
      <div class="meta">${meta} · ${Math.round(pct)}% used</div>
      <div class="bar"><span class="${progressClass(pct)}" style="width:${Math.min(100, pct)}%"></span></div>
      <div class="budget-edit">
        <label for="budget-${c.id}">Monthly budget</label>
        <input id="budget-${c.id}" type="number" min="0" step="1" value="${budget}" data-cat="${c.id}">
        <button class="btn secondary small" type="button" data-action="save-budget" data-cat="${c.id}" data-name="${esc(c.name)}">Save</button>
      </div>
    </div>`;
  }).join('');
  return `
  <h1>Budgets</h1>
  <p class="sub">Set a monthly limit per category for ${monthLabel(ym)}. Change any number and press Save — the dashboard and reports update at once.</p>
  <section class="card">
    <div class="total-row"><span>Total budget: ${money(totalBudget)}</span><span>Spent so far: ${money(totalSpent)}</span><span>Remaining: ${money(totalBudget - totalSpent)}</span></div>
  </section>
  <div class="budget-grid">${cards}</div>
  <div class="status" id="form-status" aria-live="polite"></div>`;
}

// --- Goals ---

export function renderGoals(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const reached = g.saved >= g.target;
    return `<div class="goal-card">
      <h3>${esc(g.name)} ${reached ? '<span class="pill done">Reached</span>' : ''}</h3>
      <div><span class="big">${money(g.saved)}</span> <span class="target">of ${money(g.target)} target</span></div>
      <div class="bar"><span style="width:${pct}%"></span></div>
      <div class="target">${reached ? 'Goal reached — great work.' : `${money(g.target - g.saved)} to go · ${pct}%`}</div>
      <div class="goal-add">
        <input type="number" min="1" step="1" placeholder="$ amount" data-goal-input="${g.id}" aria-label="Amount to add to ${esc(g.name)}">
        <button class="btn secondary small" type="button" data-action="add-funds" data-id="${g.id}" data-name="${esc(g.name)}">Add funds</button>
      </div>
    </div>`;
  }).join('');
  return `
  <h1>Savings goals</h1>
  <p class="sub">Put money aside for the things that matter. Add funds any time — progress saves in this browser.</p>
  <div class="goal-grid">${cards}</div>
  <section class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form class="form" id="new-goal-form">
      <div class="field grow"><label for="goal-name">Goal name</label>
        <input id="goal-name" name="name" type="text" placeholder="e.g. New washing machine" maxlength="60" required></div>
      <div class="field"><label for="goal-target">Target ($)</label>
        <input id="goal-target" name="target" type="number" min="1" step="1" placeholder="1000" required></div>
      <button class="btn" type="submit">Add goal</button>
    </form>
    <div class="status" id="form-status" aria-live="polite"></div>
  </section>`;
}

// --- Reports ---

export function renderReports(state, ym) {
  const months = [shiftMonth(ym, -3), shiftMonth(ym, -2), shiftMonth(ym, -1), ym];
  const totals = months.map((m) => ({ month: m, ...totalsForMonth(state, m) }));
  const avgSpent = totals.reduce((s, t) => s + t.spent, 0) / totals.length;
  const avgRate = totals.reduce((s, t) => s + (t.income > 0 ? t.remaining / t.income : 0), 0) / totals.length;
  const cats = categoryTotals(state, ym).filter((c) => c.spent > 0);
  const top = cats[0];
  const budgets = budgetsForMonth(state, ym);
  const spentThisMonth = totalsForMonth(state, ym).spent;

  const catRows = cats.map((c) => {
    const budget = budgets[c.id] ?? 0;
    return `<tr><td><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:4px;background:${c.color};margin-right:7px"></span>${esc(c.name)}</td>
      <td class="num">${money2(c.spent)}</td>
      <td class="num">${Math.round((c.spent / Math.max(1, spentThisMonth)) * 100)}%</td>
      <td class="num">${money2(budget)}</td>
      <td class="num">${money2(budget - c.spent)}</td></tr>`;
  }).join('');

  const monthRows = totals.map((t) => `<tr>
      <td>${monthLabel(t.month)}</td>
      <td class="num">${money2(t.income)}</td>
      <td class="num">${money2(t.spent)}</td>
      <td class="num">${money2(t.remaining)}</td>
      <td class="num">${t.income > 0 ? Math.round((t.remaining / t.income) * 100) : 0}%</td>
    </tr>`).join('');

  return `
  <h1>Reports</h1>
  <p class="sub">How ${monthLabel(ym)} compares with the three months before it.</p>
  <div class="kpi-row">
    <div class="stat"><div class="label">Average monthly spending</div><div class="value">${money(Math.round(avgSpent))}</div><div class="note">Last 4 months</div></div>
    <div class="stat"><div class="label">Average savings rate</div><div class="value good">${Math.round(avgRate * 100)}%</div><div class="note">Of income not spent</div></div>
    <div class="stat"><div class="label">Biggest category — ${monthLabel(ym)}</div><div class="value">${top ? esc(top.name) : '—'}</div><div class="note">${top ? money2(top.spent) : 'No spending yet'}</div></div>
  </div>
  <section class="card">
    <h2>Income vs spending</h2>
    <div class="chart-wrap"><canvas id="bars" style="width:100%;height:280px"></canvas></div>
    <p class="count"><span style="color:#16a34a;font-weight:700">■</span> Income &nbsp; <span style="color:#dc2626;font-weight:700">■</span> Spending</p>
  </section>
  <div class="grid-2">
    <section class="card">
      <h2>Spending by category — ${monthLabel(ym)}</h2>
      <table class="report-table">
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget</th><th class="num">Left</th></tr></thead>
        <tbody>${catRows}</tbody>
      </table>
    </section>
    <section class="card">
      <h2>Month by month</h2>
      <table class="report-table">
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Left</th><th class="num">Saved</th></tr></thead>
        <tbody>${monthRows}</tbody>
      </table>
    </section>
  </div>`;
}
