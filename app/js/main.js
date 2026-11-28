// HomeLedger app: routing, month navigation, and every control's behaviour.
//
// The site is one page with hash routes (#/, #/transactions, #/budgets,
// #/goals, #/reports). Rendering is views.js; this file wires the buttons,
// forms and filters, draws the charts after each render, and saves every
// change to the store (localStorage) at once.

import {
  store, CURRENT_MONTH, CATEGORIES, INCOME_CATEGORIES, categoryById,
  txnsForMonth, totalsForMonth, categoryTotals, budgetsForMonth,
  monthLabel, shiftMonth,
} from './data.js';
import { drawDonut, drawGroupedBars } from './charts.js';
import * as views from './views.js';

let state = store.load();
let currentMonth = CURRENT_MONTH;
let flash = '';

const viewEl = document.getElementById('view');
const monthLabelEl = document.getElementById('month-label');

function route() {
  return location.hash.replace(/^#\/?/, '').split('/')[0] || '';
}

function render() {
  const r = route();
  document.querySelectorAll('#mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  monthLabelEl.textContent = monthLabel(currentMonth);
  if (r === 'transactions') {
    const defaultDate = currentMonth === CURRENT_MONTH ? '2026-11-28' : `${currentMonth}-01`;
    viewEl.innerHTML = views.renderTransactions(state, currentMonth, defaultDate);
  } else if (r === 'budgets') {
    viewEl.innerHTML = views.renderBudgets(state, currentMonth);
  } else if (r === 'goals') {
    viewEl.innerHTML = views.renderGoals(state);
  } else if (r === 'reports') {
    viewEl.innerHTML = views.renderReports(state, currentMonth);
  } else {
    viewEl.innerHTML = views.renderDashboard(state, currentMonth);
  }
  drawCharts();
  bindFilters();
  if (flash) {
    const status = document.getElementById('form-status');
    if (status) status.textContent = flash;
    flash = '';
  }
}

function drawCharts() {
  const donut = document.getElementById('donut');
  if (donut) {
    const items = categoryTotals(state, currentMonth)
      .filter((c) => c.spent > 0)
      .map((c) => ({ name: c.name, value: c.spent, color: c.color }));
    drawDonut(donut, items);
  }
  const bars = document.getElementById('bars');
  if (bars) {
    const months = [shiftMonth(currentMonth, -3), shiftMonth(currentMonth, -2), shiftMonth(currentMonth, -1), currentMonth];
    const rows = months.map((m) => {
      const t = totalsForMonth(state, m);
      return { label: monthLabel(m).split(' ')[0].slice(0, 3), income: t.income, expense: t.spent };
    });
    drawGroupedBars(bars, rows);
  }
}

function currentFilters() {
  const q = document.getElementById('filter-search');
  const cat = document.getElementById('filter-cat');
  const kind = document.getElementById('filter-kind');
  return {
    q: q ? q.value : '',
    cat: cat ? cat.value : 'all',
    kind: kind ? kind.value : 'all',
  };
}

function refreshTxnList() {
  const list = document.getElementById('txn-list');
  const count = document.getElementById('txn-count');
  if (!list) return;
  const f = currentFilters();
  list.innerHTML = views.renderTxnList(state, currentMonth, f);
  const shown = list.querySelectorAll('.txn-row').length;
  if (count) {
    count.textContent = `${shown} transaction${shown === 1 ? '' : 's'} shown in ${monthLabel(currentMonth)}`;
  }
}

function bindFilters() {
  for (const id of ['filter-search', 'filter-cat', 'filter-kind']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', refreshTxnList);
  }
  const kindSelect = document.getElementById('txn-kind');
  const catSelect = document.getElementById('txn-cat');
  if (kindSelect && catSelect) {
    kindSelect.addEventListener('change', () => {
      const list = kindSelect.value === 'income' ? INCOME_CATEGORIES : CATEGORIES;
      catSelect.innerHTML = list.map((c) => `<option value="${c.id}">${views.esc(c.name)}</option>`).join('');
    });
  }
}

// --- Actions (one delegated listener each: the view is re-rendered often). ---

viewEl.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'delete-txn') {
    if (!window.confirm(`Delete "${btn.dataset.desc}"?`)) return;
    state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.id);
    store.save(state);
    render();
    return;
  }

  if (action === 'save-budget') {
    const card = btn.closest('.budget-edit');
    const input = card ? card.querySelector('input') : null;
    const value = input ? Number(input.value) : NaN;
    if (!Number.isFinite(value) || value < 0) {
      flash = 'Enter a budget of $0 or more.';
      render();
      return;
    }
    const budgets = budgetsForMonth(state, currentMonth);
    budgets[btn.dataset.cat] = Math.round(value * 100) / 100;
    state.budgets[currentMonth] = budgets;
    store.save(state);
    flash = `Budget for ${btn.dataset.name} set to $${value.toLocaleString('en-US')}.`;
    render();
    return;
  }

  if (action === 'add-funds') {
    const goal = state.goals.find((g) => g.id === btn.dataset.id);
    const input = document.querySelector(`[data-goal-input="${btn.dataset.id}"]`);
    const value = input ? Number(input.value) : NaN;
    if (!goal || !Number.isFinite(value) || value <= 0) {
      flash = 'Enter an amount above $0 to add.';
      render();
      return;
    }
    goal.saved = Math.min(goal.target, Math.round((goal.saved + value) * 100) / 100);
    store.save(state);
    flash = goal.saved >= goal.target
      ? `${goal.name} is fully funded — goal reached.`
      : `Added $${value.toLocaleString('en-US')} to ${goal.name}.`;
    render();
  }
});

viewEl.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === 'add-txn-form') {
    const data = new FormData(form);
    const date = String(data.get('date') || '');
    const desc = String(data.get('desc') || '').trim();
    const cat = String(data.get('cat') || '');
    const kind = String(data.get('kind') || 'expense');
    const amount = Number(data.get('amount'));
    if (!date || !desc || !amount || amount <= 0 || !categoryById(cat)) {
      flash = 'Fill in a date, a description and an amount above $0.';
      render();
      return;
    }
    const month = date.slice(0, 7);
    state.transactions.push({
      id: `t${state.nextId}`,
      month, date, desc, cat, kind, amount: Math.round(amount * 100) / 100,
    });
    state.nextId += 1;
    store.save(state);
    currentMonth = month;
    flash = `Added "${desc}" — $${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}.`;
    render();
    return;
  }

  if (form.id === 'new-goal-form') {
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const target = Number(data.get('target'));
    if (!name || !target || target <= 0) {
      flash = 'Give the goal a name and a target above $0.';
      render();
      return;
    }
    state.goals.push({ id: `g${Date.now()}`, name, target: Math.round(target * 100) / 100, saved: 0 });
    store.save(state);
    flash = `Goal "${name}" added — start saving toward it.`;
    render();
  }
});

// --- Month navigation + reset (static header/footer controls). ---

document.getElementById('prev-month').addEventListener('click', () => {
  currentMonth = shiftMonth(currentMonth, -1);
  render();
});
document.getElementById('next-month').addEventListener('click', () => {
  currentMonth = shiftMonth(currentMonth, 1);
  render();
});
document.getElementById('reset-data').addEventListener('click', () => {
  if (!window.confirm('Reset HomeLedger to the sample data? Your changes will be lost.')) return;
  state = store.reset();
  currentMonth = CURRENT_MONTH;
  render();
});

window.addEventListener('hashchange', render);
render();
