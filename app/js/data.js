// HomeLedger data: the sample household figures and the store that keeps them.
//
// Everything is local: the state lives in localStorage under "homeledger-v1"
// and the seed below is only used the first time the site is opened (or after
// a reset). Amounts are US dollars. The household is a two-adult family with
// one salary, some freelance income, a $1,450 rent, and ordinary monthly costs.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#0f766e' },
  { id: 'groceries', name: 'Groceries', color: '#16a34a' },
  { id: 'utilities', name: 'Utilities', color: '#0284c7' },
  { id: 'transport', name: 'Transport', color: '#7c3aed' },
  { id: 'dining', name: 'Dining Out', color: '#ea580c' },
  { id: 'entertainment', name: 'Entertainment', color: '#db2777' },
  { id: 'health', name: 'Health', color: '#dc2626' },
  { id: 'shopping', name: 'Shopping', color: '#ca8a04' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#475569' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary' },
  { id: 'freelance', name: 'Freelance' },
  { id: 'other-income', name: 'Other Income' },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const CURRENT_MONTH = '2026-11';

// One row per transaction: [day, description, category, amount].
// Income rows live in their own list so the two kinds never mix up.
const SEED = {
  '2026-11': {
    income: [
      [1, 'Paycheck — Acme Corp', 'salary', 4850],
      [12, 'Design project — freelance', 'freelance', 620],
    ],
    expenses: [
      [1, 'Rent — Maple Apartments', 'housing', 1450],
      [2, 'Whole Foods Market', 'groceries', 86.4],
      [3, 'City Power & Light — electric', 'utilities', 92.15],
      [4, 'Shell — gas', 'transport', 38.5],
      [5, 'Olive Garden — dinner', 'dining', 54.2],
      [6, "Trader Joe's", 'groceries', 64.75],
      [7, 'Comcast — internet', 'utilities', 79.99],
      [8, 'Netflix', 'subscriptions', 15.49],
      [9, 'Amazon — household', 'shopping', 42.3],
      [10, 'Car insurance — Geico', 'transport', 112],
      [10, 'CVS Pharmacy', 'health', 28.75],
      [11, 'Metro card — monthly', 'transport', 34],
      [12, 'Chipotle — lunch', 'dining', 18.9],
      [13, 'Costco', 'groceries', 128.6],
      [14, 'AMC — movie night', 'entertainment', 32],
      [15, 'Spotify', 'subscriptions', 11.99],
      [15, 'Target — home supplies', 'shopping', 54],
      [16, 'Target — clothes', 'shopping', 67.45],
      [17, 'Water bill', 'utilities', 46.8],
      [18, 'Pizza night', 'dining', 36.75],
      [19, 'Uber', 'transport', 22.4],
      [20, 'Safeway', 'groceries', 74.2],
      [21, 'Gym membership', 'health', 29],
      [22, 'Concert tickets', 'entertainment', 58],
      [23, 'H&M', 'shopping', 45.99],
      [24, 'Whole Foods Market', 'groceries', 91.3],
      [25, 'Sushi dinner', 'dining', 68.4],
      [26, 'Shell — gas', 'transport', 41.2],
      [27, 'iCloud storage', 'subscriptions', 2.99],
      [28, 'Farmers market', 'groceries', 38.5],
    ],
  },
  '2026-10': {
    income: [
      [1, 'Paycheck — Acme Corp', 'salary', 4850],
      [20, 'Freelance — logo work', 'freelance', 410],
    ],
    expenses: [
      [1, 'Rent — Maple Apartments', 'housing', 1450],
      [2, 'Whole Foods Market', 'groceries', 94.1],
      [4, 'Electric — City Power', 'utilities', 88.4],
      [5, 'Chevron — gas', 'transport', 44],
      [7, 'Costco', 'groceries', 142.3],
      [9, 'Netflix', 'subscriptions', 15.49],
      [10, 'Dinner — Thai place', 'dining', 47.6],
      [12, 'Amazon', 'shopping', 58.2],
      [14, 'Safeway', 'groceries', 81.45],
      [15, 'Spotify', 'subscriptions', 11.99],
      [16, 'Gym membership', 'health', 29],
      [18, 'Uber', 'transport', 19.8],
      [20, 'Whole Foods', 'groceries', 77.9],
      [21, 'Movie night', 'entertainment', 28],
      [23, 'Target', 'shopping', 73.15],
      [25, 'Internet — Comcast', 'utilities', 79.99],
      [27, 'Chipotle', 'dining', 21.35],
      [29, 'CVS Pharmacy', 'health', 34.2],
    ],
  },
  '2026-09': {
    income: [[1, 'Paycheck — Acme Corp', 'salary', 4850]],
    expenses: [
      [1, 'Rent — Maple Apartments', 'housing', 1450],
      [3, 'Whole Foods', 'groceries', 88.75],
      [5, 'Electric', 'utilities', 96.2],
      [6, 'Shell — gas', 'transport', 39.6],
      [8, 'Costco', 'groceries', 135.4],
      [10, 'Netflix', 'subscriptions', 15.49],
      [12, 'Dinner — Italian', 'dining', 62.3],
      [15, 'Spotify', 'subscriptions', 11.99],
      [17, 'Safeway', 'groceries', 69.8],
      [19, 'Gym', 'health', 29],
      [21, 'Amazon', 'shopping', 49.9],
      [24, 'Whole Foods', 'groceries', 83.15],
      [26, 'Movie night', 'entertainment', 31],
      [28, 'CVS', 'health', 22.45],
    ],
  },
  '2026-08': {
    income: [
      [1, 'Paycheck — Acme Corp', 'salary', 4850],
      [18, 'Freelance — illustration', 'freelance', 300],
    ],
    expenses: [
      [1, 'Rent — Maple Apartments', 'housing', 1450],
      [2, 'Whole Foods', 'groceries', 91.2],
      [4, 'Electric', 'utilities', 101.35],
      [7, 'Costco', 'groceries', 128.9],
      [9, 'Netflix', 'subscriptions', 15.49],
      [11, 'Shell — gas', 'transport', 42.75],
      [13, 'Dinner — sushi', 'dining', 71.2],
      [16, 'Spotify', 'subscriptions', 11.99],
      [19, 'Safeway', 'groceries', 76.4],
      [21, 'Gym', 'health', 29],
      [23, 'Target', 'shopping', 64.3],
      [26, 'Whole Foods', 'groceries', 84.6],
      [28, 'Concert', 'entertainment', 45],
    ],
  },
};

// The monthly budget template: what the household plans to spend per category.
const BUDGET_TEMPLATE = {
  housing: 1450,
  groceries: 550,
  utilities: 230,
  transport: 260,
  dining: 200,
  entertainment: 120,
  health: 150,
  shopping: 220,
  subscriptions: 75,
};

function seedState() {
  const transactions = [];
  let n = 0;
  for (const ym of Object.keys(SEED)) {
    for (const [day, desc, cat, amount] of SEED[ym].income) {
      transactions.push({
        id: `t${++n}`, month: ym,
        date: `${ym}-${String(day).padStart(2, '0')}`,
        desc, cat, kind: 'income', amount,
      });
    }
    for (const [day, desc, cat, amount] of SEED[ym].expenses) {
      transactions.push({
        id: `t${++n}`, month: ym,
        date: `${ym}-${String(day).padStart(2, '0')}`,
        desc, cat, kind: 'expense', amount,
      });
    }
  }
  const budgets = {};
  for (const ym of Object.keys(SEED)) budgets[ym] = { ...BUDGET_TEMPLATE };
  budgets['2026-10'] = { ...BUDGET_TEMPLATE, groceries: 520, dining: 180, shopping: 200 };
  return {
    nextId: n + 1,
    transactions,
    budgets,
    goals: [
      { id: 'g1', name: 'Emergency Fund', target: 5000, saved: 3250 },
      { id: 'g2', name: 'Family Vacation', target: 1800, saved: 940 },
      { id: 'g3', name: 'New Laptop', target: 1200, saved: 640 },
    ],
  };
}

const KEY = 'homeledger-v1';
let memoryFallback = null;

export const store = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) return parsed;
      }
    } catch {
      // Storage unavailable (private mode, file://): keep state in memory.
    }
    if (memoryFallback) return memoryFallback;
    const fresh = seedState();
    this.save(fresh);
    return fresh;
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      memoryFallback = state;
    }
  },
  reset() {
    const fresh = seedState();
    try {
      localStorage.setItem(KEY, JSON.stringify(fresh));
    } catch {
      memoryFallback = fresh;
    }
    return fresh;
  },
};

// --- Read helpers: pure functions over the state, used by every view. ---

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id)
    || INCOME_CATEGORIES.find((c) => c.id === id)
    || { id, name: id, color: '#94a3b8' };
}

export function txnsForMonth(state, ym) {
  return state.transactions
    .filter((t) => t.month === ym)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function totalsForMonth(state, ym) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.month !== ym) continue;
    if (t.kind === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, remaining: income - spent };
}

export function categoryTotals(state, ym) {
  const totals = new Map();
  for (const t of state.transactions) {
    if (t.month !== ym || t.kind !== 'expense') continue;
    totals.set(t.cat, (totals.get(t.cat) ?? 0) + t.amount);
  }
  return CATEGORIES.map((c) => ({ ...c, spent: totals.get(c.id) ?? 0 }))
    .sort((a, b) => b.spent - a.spent);
}

export function budgetsForMonth(state, ym) {
  return state.budgets[ym] ?? { ...BUDGET_TEMPLATE };
}

export function monthsWithData(state) {
  return [...new Set(state.transactions.map((t) => t.month))].sort();
}

export function money(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function money2(n) {
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
