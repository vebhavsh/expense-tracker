/* =============================================
   EXPENSE TRACKER — APPLICATION LOGIC
   ============================================= */

(function () {
  'use strict';

  // ── Constants ──
  const STORAGE_KEY = 'expense_tracker_data';
  const DEFAULT_CATEGORIES = [
    'Salary', 'Freelance', 'Investments', 'Rent', 'Groceries',
    'Utilities', 'Transport', 'Dining Out', 'Entertainment',
    'Shopping', 'Healthcare', 'Education', 'Travel', 'Subscriptions', 'Other'
  ];

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // ── Data Layer (localStorage) ──
  const Store = {
    _cache: null,

    _defaults() {
      return {
        categories: [...DEFAULT_CATEGORIES],
        transactions: [],
        budgets: {},
        recurringBills: [],
        goals: [],
        debts: [],
        fdEntries: [],
        activityLog: [],
        themeColor: 'cyan'
      };
    },

    load() {
      if (this._cache) return this._cache;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        this._cache = raw ? JSON.parse(raw) : this._defaults();
      } catch {
        this._cache = this._defaults();
      }
      // Ensure structure integrity
      if (!Array.isArray(this._cache.categories)) this._cache.categories = [...DEFAULT_CATEGORIES];
      if (!Array.isArray(this._cache.transactions)) this._cache.transactions = [];
      if (!this._cache.budgets || typeof this._cache.budgets !== 'object') this._cache.budgets = {};
      if (!Array.isArray(this._cache.recurringBills)) this._cache.recurringBills = [];
      if (!Array.isArray(this._cache.goals)) this._cache.goals = [];
      if (!Array.isArray(this._cache.debts)) this._cache.debts = [];
      if (!Array.isArray(this._cache.fdEntries)) this._cache.fdEntries = [];
      if (!Array.isArray(this._cache.activityLog)) this._cache.activityLog = [];
      if (!this._cache.themeColor) this._cache.themeColor = 'cyan';
      this.applyTheme(this._cache.themeColor);
      return this._cache;
    },

    save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._cache));
    },

    applyTheme(colorName) {
      const themes = {
        cyan: { accent: '#00e5ff', glow: '0 0 20px #00e5ff22, 0 0 60px #00e5ff08' },
        magenta: { accent: '#ff2d75', glow: '0 0 20px #ff2d7522, 0 0 60px #ff2d7508' },
        green: { accent: '#00e676', glow: '0 0 20px #00e67622, 0 0 60px #00e67608' },
        orange: { accent: '#ff9100', glow: '0 0 20px #ff910022, 0 0 60px #ff910008' },
        purple: { accent: '#b388ff', glow: '0 0 20px #b388ff22, 0 0 60px #b388ff08' }
      };
      const theme = themes[colorName] || themes.cyan;
      document.documentElement.style.setProperty('--accent-cyan', theme.accent);
      document.documentElement.style.setProperty('--glow-cyan', theme.glow);
      document.documentElement.style.setProperty('--border-focus', theme.accent + '55');
    },

    setTheme(colorName) {
      this.load().themeColor = colorName;
      this.save();
      this.applyTheme(colorName);
    },

    getTransactions() {
      return this.load().transactions;
    },

    addTransaction(txn) {
      txn.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      this.load().transactions.unshift(txn);
      this.save();
      return txn;
    },

    deleteTransaction(id) {
      const data = this.load();
      data.transactions = data.transactions.filter(t => t.id !== id);
      this.save();
    },

    getCategories() {
      return this.load().categories;
    },

    addCategory(name) {
      const data = this.load();
      const trimmed = name.trim();
      if (!trimmed) return false;
      if (data.categories.some(c => c.toLowerCase() === trimmed.toLowerCase())) return false;
      data.categories.push(trimmed);
      data.categories.sort((a, b) => a.localeCompare(b));
      this.save();
      return true;
    },

    deleteCategory(name) {
      const data = this.load();
      data.categories = data.categories.filter(c => c !== name);
      this.save();
    },

    // ── Budgets ──
    getBudgets() {
      return this.load().budgets;
    },

    setBudget(category, limit) {
      this.load().budgets[category] = parseFloat(limit);
      this.save();
    },

    deleteBudget(category) {
      delete this.load().budgets[category];
      this.save();
    },

    // ── Recurring Bills ──
    getRecurringBills() {
      return this.load().recurringBills;
    },

    addRecurringBill(bill) {
      bill.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      this.load().recurringBills.push(bill);
      this.save();
      return bill;
    },

    deleteRecurringBill(id) {
      const data = this.load();
      data.recurringBills = data.recurringBills.filter(b => b.id !== id);
      this.save();
    },

    // ── Goals ──
    getGoals() { return this.load().goals; },
    addGoal(goal) {
      goal.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      goal.saved = 0;
      this.load().goals.push(goal);
      this.save();
      return goal;
    },
    updateGoalSaved(id, amount) {
      const g = this.load().goals.find(g => g.id === id);
      if (g) { g.saved = parseFloat(amount); this.save(); }
    },
    deleteGoal(id) {
      const data = this.load();
      data.goals = data.goals.filter(g => g.id !== id);
      this.save();
    },

    // ── Debts ──
    getDebts() { return this.load().debts; },
    addDebt(debt) {
      debt.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      debt.date = new Date().toISOString().slice(0, 10);
      this.load().debts.unshift(debt);
      this.save();
      return debt;
    },
    deleteDebt(id) {
      const data = this.load();
      data.debts = data.debts.filter(d => d.id !== id);
      this.save();
    },

    // ── FD Entries ──
    getFDEntries() { return this.load().fdEntries; },
    addFDEntry(entry) {
      entry.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      this.load().fdEntries.unshift(entry);
      this.save();
      return entry;
    },
    deleteFDEntry(id) {
      const data = this.load();
      data.fdEntries = data.fdEntries.filter(e => e.id !== id);
      this.save();
    },

    // ── Activity Log ──
    getActivityLog() { return this.load().activityLog; },
    logActivity(message) {
      this.load().activityLog.unshift({ message, time: new Date().toISOString() });
      if (this._cache.activityLog.length > 200) this._cache.activityLog.length = 200;
      this.save();
    },
    clearActivityLog() {
      this.load().activityLog = [];
      this.save();
    }
  };

  // ── Utility Helpers ──
  function formatCurrency(amount) {
    const num = parseFloat(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()].slice(0, 3);
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }

  function formatDateShort(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;
  }

  function getTodayISO() {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `<span class="toast__icon">${icons[type] || icons.info}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toastOut 250ms var(--ease-out) both';
      toast.addEventListener('animationend', () => toast.remove());
    }, 2800);
  }

  // ── SPA Router ──
  const Router = {
    pages: {},

    init() {
      document.querySelectorAll('.page').forEach(section => {
        const id = section.id.replace('page-', '');
        this.pages[id] = section;
      });

      window.addEventListener('hashchange', () => this.navigate());
      this.navigate();
    },

    navigate() {
      const hash = (location.hash || '#dashboard').slice(1);
      const pageId = this.pages[hash] ? hash : 'dashboard';

      // Hide all pages, show target
      Object.values(this.pages).forEach(p => p.classList.remove('active'));
      this.pages[pageId].classList.add('active');
      // Re-trigger animation
      this.pages[pageId].style.animation = 'none';
      this.pages[pageId].offsetHeight; // reflow
      this.pages[pageId].style.animation = '';

      // Update sidebar
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.dataset.page === pageId);
      });

      // Trigger page-specific rendering
      if (pageId === 'dashboard') renderDashboard();
      else if (pageId === 'add-transaction') initAddTransactionForm();
      else if (pageId === 'transaction-history') renderHistory();
      else if (pageId === 'manage-categories') renderCategories();
      else if (pageId === 'budgets') renderBudgets();
      else if (pageId === 'reports') renderReports();
      else if (pageId === 'recurring') renderRecurringBills();
      else if (pageId === 'goals') renderGoals();
      else if (pageId === 'bill-splitter') initBillSplitter();
      else if (pageId === 'savings-calc') initSavingsCalc();
      else if (pageId === 'debt-tracker') renderDebtTracker();
      else if (pageId === 'fd-log') renderFDLog();
      else if (pageId === 'export-data') renderExportData();
      else if (pageId === 'settings') renderSettings();
    }
  };

  //  PAGE 1 — DASHBOARD
  function renderDashboard() {
    const txns = Store.getTransactions();
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // All-time balance
    let totalIncome = 0, totalExpense = 0;
    let monthIncome = 0, monthExpense = 0;

    txns.forEach(t => {
      const amount = parseFloat(t.amount);
      const d = new Date(t.date + 'T00:00:00');
      if (t.type === 'income') {
        totalIncome += amount;
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) monthIncome += amount;
      } else {
        totalExpense += amount;
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) monthExpense += amount;
      }
    });

    document.getElementById('dash-balance').textContent = formatCurrency(totalIncome - totalExpense);
    document.getElementById('dash-income').textContent = formatCurrency(monthIncome);
    document.getElementById('dash-expense').textContent = formatCurrency(monthExpense);

    const monthLabel = MONTH_NAMES[currentMonth] + ' ' + currentYear;
    document.getElementById('dash-income-month').textContent = monthLabel;
    document.getElementById('dash-expense-month').textContent = monthLabel;

    // Recent transactions (last 5)
    const recentContainer = document.getElementById('dash-recent-list');
    if (txns.length === 0) {
      recentContainer.innerHTML = '<p class="empty-state">No transactions yet. <a href="#add-transaction">Add your first one →</a></p>';
      return;
    }

    const recent = txns.slice(0, 5);
    recentContainer.innerHTML = recent.map(t => `
      <div class="recent-item">
        <div class="recent-item__icon recent-item__icon--${t.type}">
          ${t.type === 'income' ? '↑' : '↓'}
        </div>
        <div class="recent-item__details">
          <div class="recent-item__note">${escapeHtml(t.note || t.category)}</div>
          <div class="recent-item__category">${escapeHtml(t.category)}</div>
        </div>
        <div class="recent-item__amount recent-item__amount--${t.type}">
          ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
        </div>
        <div class="recent-item__date">${formatDateShort(t.date)}</div>
      </div>
    `).join('');
  }

  // ═══════════════════════════════════════════════
  //  PAGE 2 — ADD TRANSACTION
  // ═══════════════════════════════════════════════
  let formInitialized = false;

  function initAddTransactionForm() {
    populateCategoryDropdown();

    // Set default date to today
    const dateInput = document.getElementById('txn-date');
    if (!dateInput.value) dateInput.value = getTodayISO();

    if (formInitialized) return;
    formInitialized = true;

    // Type toggle
    const toggleBtns = document.querySelectorAll('.type-btn');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Form submit
    document.getElementById('transaction-form').addEventListener('submit', (e) => {
      e.preventDefault();

      const type = document.querySelector('.type-btn.active').dataset.type;
      const amount = parseFloat(document.getElementById('txn-amount').value);
      const category = document.getElementById('txn-category').value;
      const date = document.getElementById('txn-date').value;
      const note = document.getElementById('txn-note').value.trim();

      if (!amount || amount <= 0) { showToast('Please enter a valid amount.', 'error'); return; }
      if (!category) { showToast('Please select a category.', 'error'); return; }
      if (!date) { showToast('Please select a date.', 'error'); return; }

      Store.addTransaction({ type, amount, category, date, note });
      showToast(`${type === 'income' ? 'Income' : 'Expense'} of ${formatCurrency(amount)} recorded!`, 'success');

      // Reset form
      document.getElementById('txn-amount').value = '';
      document.getElementById('txn-note').value = '';
      document.getElementById('txn-date').value = getTodayISO();
      document.getElementById('txn-category').selectedIndex = 0;
      toggleBtns.forEach(b => b.classList.remove('active'));
      document.querySelector('.type-btn--expense').classList.add('active');
    });
  }

  function populateCategoryDropdown() {
    const select = document.getElementById('txn-category');
    const currentVal = select.value;
    // Keep the first placeholder option
    select.innerHTML = '<option value="" disabled selected>Select a category</option>';
    Store.getCategories().forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      if (cat === currentVal) opt.selected = true;
      select.appendChild(opt);
    });
  }

  // ═══════════════════════════════════════════════
  //  PAGE 3 — TRANSACTION HISTORY
  // ═══════════════════════════════════════════════
  let historySortCol = 'date';
  let historySortDir = 'desc';
  let historyInitialized = false;

  function renderHistory() {
    const tbody = document.getElementById('history-tbody');
    const emptyEl = document.getElementById('history-empty');
    const searchInput = document.getElementById('history-search');
    const filterType = document.getElementById('history-filter-type');

    let txns = [...Store.getTransactions()];

    // Filter by type
    const typeFilter = filterType.value;
    if (typeFilter !== 'all') {
      txns = txns.filter(t => t.type === typeFilter);
    }

    // Search filter
    const query = searchInput.value.toLowerCase().trim();
    if (query) {
      txns = txns.filter(t =>
        (t.note && t.note.toLowerCase().includes(query)) ||
        t.category.toLowerCase().includes(query) ||
        t.amount.toString().includes(query)
      );
    }

    // Sort
    txns.sort((a, b) => {
      let valA, valB;
      switch (historySortCol) {
        case 'date':
          valA = a.date; valB = b.date; break;
        case 'amount':
          valA = parseFloat(a.amount); valB = parseFloat(b.amount); break;
        case 'category':
          valA = a.category.toLowerCase(); valB = b.category.toLowerCase(); break;
        case 'type':
          valA = a.type; valB = b.type; break;
        case 'note':
          valA = (a.note || '').toLowerCase(); valB = (b.note || '').toLowerCase(); break;
        default:
          valA = a.date; valB = b.date;
      }
      if (valA < valB) return historySortDir === 'asc' ? -1 : 1;
      if (valA > valB) return historySortDir === 'asc' ? 1 : -1;
      return 0;
    });

    // Update sort arrows
    document.querySelectorAll('#history-table th.sortable').forEach(th => {
      const arrow = th.querySelector('.sort-arrow');
      th.classList.toggle('sort-active', th.dataset.sort === historySortCol);
      if (th.dataset.sort === historySortCol) {
        arrow.textContent = historySortDir === 'asc' ? ' ↑' : ' ↓';
      } else {
        arrow.textContent = '';
      }
    });

    if (txns.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      return;
    }

    emptyEl.style.display = 'none';
    tbody.innerHTML = txns.map(t => `
      <tr>
        <td>${formatDate(t.date)}</td>
        <td>${escapeHtml(t.note || '—')}</td>
        <td>${escapeHtml(t.category)}</td>
        <td><span class="type-badge type-badge--${t.type}">${t.type}</span></td>
        <td class="amount--${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</td>
        <td><button class="btn btn--danger btn-delete-txn" data-id="${t.id}">Delete</button></td>
      </tr>
    `).join('');

    // Bind delete buttons
    tbody.querySelectorAll('.btn-delete-txn').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.deleteTransaction(btn.dataset.id);
        showToast('Transaction deleted.', 'info');
        renderHistory();
      });
    });

    // Setup event listeners once
    if (!historyInitialized) {
      historyInitialized = true;

      // Sortable columns
      document.querySelectorAll('#history-table th.sortable').forEach(th => {
        th.addEventListener('click', () => {
          const col = th.dataset.sort;
          if (historySortCol === col) {
            historySortDir = historySortDir === 'asc' ? 'desc' : 'asc';
          } else {
            historySortCol = col;
            historySortDir = 'asc';
          }
          renderHistory();
        });
      });

      // Search and filter
      searchInput.addEventListener('input', debounce(renderHistory, 200));
      filterType.addEventListener('change', renderHistory);
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 4 — MANAGE CATEGORIES
  // ═══════════════════════════════════════════════
  let categoriesInitialized = false;

  function renderCategories() {
    const container = document.getElementById('categories-list');
    const categories = Store.getCategories();

    if (categories.length === 0) {
      container.innerHTML = '<p class="empty-state">No categories. Add one above.</p>';
    } else {
      container.innerHTML = categories.map(cat => `
        <div class="category-chip">
          <span class="category-chip__name">${escapeHtml(cat)}</span>
          <button class="category-chip__delete" data-cat="${escapeHtml(cat)}" title="Delete category">✕</button>
        </div>
      `).join('');

      container.querySelectorAll('.category-chip__delete').forEach(btn => {
        btn.addEventListener('click', () => {
          const catName = btn.dataset.cat;
          Store.deleteCategory(catName);
          showToast(`Category "${catName}" deleted.`, 'info');
          renderCategories();
        });
      });
    }

    if (!categoriesInitialized) {
      categoriesInitialized = true;
      document.getElementById('cat-add-btn').addEventListener('click', addCategory);
      document.getElementById('cat-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); addCategory(); }
      });
    }
  }

  function addCategory() {
    const input = document.getElementById('cat-input');
    const name = input.value.trim();
    if (!name) { showToast('Enter a category name.', 'error'); return; }

    const added = Store.addCategory(name);
    if (added) {
      showToast(`Category "${name}" added!`, 'success');
      input.value = '';
      renderCategories();
    } else {
      showToast('Category already exists.', 'error');
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 5 — BUDGET GOALS

  let budgetInitialized = false;

  function renderBudgets() {
    // Populate category dropdown (only categories not already budgeted)
    const budgetSelect = document.getElementById('budget-category');
    const budgets = Store.getBudgets();
    const categories = Store.getCategories();
    budgetSelect.innerHTML = '<option value="" disabled selected>Select category</option>';
    categories.forEach(cat => {
      if (!budgets[cat]) {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        budgetSelect.appendChild(opt);
      }
    });

    // Get current month spending per category
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const spending = {};
    Store.getTransactions().forEach(t => {
      if (t.type !== 'expense') return;
      const d = new Date(t.date + 'T00:00:00');
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        spending[t.category] = (spending[t.category] || 0) + parseFloat(t.amount);
      }
    });

    const container = document.getElementById('budget-list');
    const emptyEl = document.getElementById('budget-empty');
    const budgetEntries = Object.entries(budgets);

    if (budgetEntries.length === 0) {
      emptyEl.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(emptyEl);
    } else {
      emptyEl.style.display = 'none';
      container.innerHTML = budgetEntries.map(([cat, limit]) => {
        const spent = spending[cat] || 0;
        const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
        const remaining = limit - spent;
        let level = 'safe';
        if (pct >= 90) level = 'danger';
        else if (pct >= 70) level = 'warning';

        return `
        <div class="budget-item">
          <div class="budget-item__header">
            <span class="budget-item__category">${escapeHtml(cat)}</span>
            <div class="budget-item__amounts">
              <span class="budget-item__spent">Spent: ${formatCurrency(spent)}</span>
              <span class="budget-item__limit">/ ${formatCurrency(limit)}</span>
              <span class="budget-item__actions">
                <button class="btn btn--danger btn-delete-budget" data-cat="${escapeHtml(cat)}">Remove</button>
              </span>
            </div>
          </div>
          <div class="progress-bar">
            <div class="progress-bar__fill progress-bar__fill--${level}" style="width: ${pct.toFixed(1)}%"></div>
          </div>
          <div class="budget-item__footer">
            <span class="budget-item__percent budget-item__percent--${level}">${pct.toFixed(0)}% used</span>
            <span class="budget-item__remaining">${remaining >= 0 ? formatCurrency(remaining) + ' remaining' : 'Over by ' + formatCurrency(Math.abs(remaining))}</span>
          </div>
        </div>
      `;
      }).join('');

      container.querySelectorAll('.btn-delete-budget').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.deleteBudget(btn.dataset.cat);
          showToast(`Budget for "${btn.dataset.cat}" removed.`, 'info');
          renderBudgets();
        });
      });
    }

    if (!budgetInitialized) {
      budgetInitialized = true;
      document.getElementById('budget-add-btn').addEventListener('click', () => {
        const cat = budgetSelect.value;
        const limit = parseFloat(document.getElementById('budget-limit').value);
        if (!cat) { showToast('Select a category.', 'error'); return; }
        if (!limit || limit <= 0) { showToast('Enter a valid limit.', 'error'); return; }
        Store.setBudget(cat, limit);
        document.getElementById('budget-limit').value = '';
        showToast(`Budget of ${formatCurrency(limit)} set for "${cat}".`, 'success');
        renderBudgets();
      });
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 6 — MONTHLY REPORT
  // ═══════════════════════════════════════════════
  let reportInitialized = false;

  function renderReports() {
    const monthSelect = document.getElementById('report-month');
    const yearSelect = document.getElementById('report-year');

    // Populate dropdowns if empty
    if (monthSelect.options.length === 0) {
      MONTH_NAMES.forEach((m, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = m;
        monthSelect.appendChild(opt);
      });
      monthSelect.value = new Date().getMonth();

      const currentYear = new Date().getFullYear();
      for (let y = currentYear; y >= currentYear - 5; y--) {
        const opt = document.createElement('option');
        opt.value = y;
        opt.textContent = y;
        yearSelect.appendChild(opt);
      }
      yearSelect.value = currentYear;
    }

    if (!reportInitialized) {
      reportInitialized = true;
      document.getElementById('report-generate-btn').addEventListener('click', generateReport);
    }
  }

  function generateReport() {
    const month = parseInt(document.getElementById('report-month').value);
    const year = parseInt(document.getElementById('report-year').value);
    const output = document.getElementById('report-output');

    const txns = Store.getTransactions().filter(t => {
      const d = new Date(t.date + 'T00:00:00');
      return d.getMonth() === month && d.getFullYear() === year;
    });

    if (txns.length === 0) {
      output.innerHTML = `<div class="report-section"><p class="report-no-data">No transactions found for ${MONTH_NAMES[month]} ${year}.</p></div>`;
      return;
    }

    let totalIncome = 0, totalExpense = 0;
    const categorySpend = {};
    const categoryCounts = {};

    txns.forEach(t => {
      const amt = parseFloat(t.amount);
      if (t.type === 'income') totalIncome += amt;
      else {
        totalExpense += amt;
        categorySpend[t.category] = (categorySpend[t.category] || 0) + amt;
        categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
      }
    });

    const net = totalIncome - totalExpense;
    const sorted = Object.entries(categorySpend).sort((a, b) => b[1] - a[1]);

    // Summary section
    let html = `
      <div class="report-section">
        <div class="report-section__title">Summary — ${MONTH_NAMES[month]} ${year}</div>
        <div class="report-summary-grid">
          <div class="report-stat">
            <div class="report-stat__label">Total Income</div>
            <div class="report-stat__value report-stat__value--income">${formatCurrency(totalIncome)}</div>
          </div>
          <div class="report-stat">
            <div class="report-stat__label">Total Expenses</div>
            <div class="report-stat__value report-stat__value--expense">${formatCurrency(totalExpense)}</div>
          </div>
          <div class="report-stat">
            <div class="report-stat__label">Net Savings</div>
            <div class="report-stat__value report-stat__value--net">${formatCurrency(net)}</div>
          </div>
          <div class="report-stat">
            <div class="report-stat__label">Transactions</div>
            <div class="report-stat__value report-stat__value--count">${txns.length}</div>
          </div>
        </div>
      </div>
    `;

    // Top spending categories
    if (sorted.length > 0) {
      html += `
        <div class="report-section">
          <div class="report-section__title">Highest Spending Categories</div>
          <ul class="report-list">
            ${sorted.slice(0, 8).map((entry, i) => {
        const [cat, amt] = entry;
        const count = categoryCounts[cat];
        return `
                <li class="report-list__item">
                  <span class="report-list__rank">#${i + 1}</span>
                  <span class="report-list__name">${escapeHtml(cat)}</span>
                  <span class="report-list__value">${formatCurrency(amt)}</span>
                  <span class="report-list__count">${count} txn${count > 1 ? 's' : ''}</span>
                </li>
              `;
      }).join('')}
          </ul>
        </div>
      `;
    }

    // All transactions table
    html += `
      <div class="report-section">
        <div class="report-section__title">All Transactions</div>
        <table class="report-table">
          <thead>
            <tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th></tr>
          </thead>
          <tbody>
            ${txns.sort((a, b) => a.date.localeCompare(b.date)).map(t => `
              <tr>
                <td>${formatDate(t.date)}</td>
                <td>${escapeHtml(t.note || '—')}</td>
                <td>${escapeHtml(t.category)}</td>
                <td><span class="type-badge type-badge--${t.type}">${t.type}</span></td>
                <td class="amount--${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    output.innerHTML = html;
  }

  // ═══════════════════════════════════════════════
  //  PAGE 7 — RECURRING BILLS
  // ═══════════════════════════════════════════════
  let billsInitialized = false;

  function renderRecurringBills() {
    const bills = Store.getRecurringBills();
    const tbody = document.getElementById('bills-tbody');
    const tableWrap = document.getElementById('bills-table-wrap');
    const emptyEl = document.getElementById('bills-empty');
    const summaryEl = document.getElementById('bills-summary');
    const today = new Date().getDate();

    if (bills.length === 0) {
      tableWrap.style.display = 'none';
      emptyEl.style.display = 'block';
      summaryEl.innerHTML = '';
    } else {
      emptyEl.style.display = 'none';
      tableWrap.style.display = 'block';

      // Summary
      const totalMonthly = bills.reduce((s, b) => s + parseFloat(b.amount), 0);
      const upcomingCount = bills.filter(b => b.dueDay > today).length;
      const overdueCount = bills.filter(b => b.dueDay < today).length;

      summaryEl.innerHTML = `
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Monthly Bills</div>
          <div class="bills-summary-card__value">${formatCurrency(totalMonthly)}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Bills</div>
          <div class="bills-summary-card__value">${bills.length}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Upcoming</div>
          <div class="bills-summary-card__value">${upcomingCount}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Past Due Day</div>
          <div class="bills-summary-card__value">${overdueCount}</div>
        </div>
      `;

      // Table
      const sorted = [...bills].sort((a, b) => a.dueDay - b.dueDay);
      tbody.innerHTML = sorted.map(b => {
        let status, statusClass;
        const diff = b.dueDay - today;
        if (diff < 0) { status = 'Past due'; statusClass = 'overdue'; }
        else if (diff <= 3) { status = 'Due soon'; statusClass = 'due-soon'; }
        else { status = 'Upcoming'; statusClass = 'upcoming'; }

        return `
          <tr>
            <td>${escapeHtml(b.name)}</td>
            <td class="amount--expense">${formatCurrency(b.amount)}</td>
            <td>${ordinal(b.dueDay)} of every month</td>
            <td><span class="bill-status bill-status--${statusClass}">${status}</span></td>
            <td><button class="btn btn--danger btn-delete-bill" data-id="${b.id}">Delete</button></td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-delete-bill').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.deleteRecurringBill(btn.dataset.id);
          showToast('Bill removed.', 'info');
          renderRecurringBills();
        });
      });
    }

    if (!billsInitialized) {
      billsInitialized = true;
      document.getElementById('bill-add-btn').addEventListener('click', () => {
        const name = document.getElementById('bill-name').value.trim();
        const amount = parseFloat(document.getElementById('bill-amount').value);
        const dueDay = parseInt(document.getElementById('bill-due-day').value);
        if (!name) { showToast('Enter a bill name.', 'error'); return; }
        if (!amount || amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }
        if (!dueDay || dueDay < 1 || dueDay > 31) { showToast('Enter a due day (1-31).', 'error'); return; }
        Store.addRecurringBill({ name, amount, dueDay });
        document.getElementById('bill-name').value = '';
        document.getElementById('bill-amount').value = '';
        document.getElementById('bill-due-day').value = '';
        showToast(`Bill "${name}" added!`, 'success');
        renderRecurringBills();
      });
    }
  }

  function ordinal(n) {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[v] || s[(v - 20) % 10] || s[0]);
  }

  // ═══════════════════════════════════════════════
  //  PAGE 8 — SAVINGS GOALS
  // ═══════════════════════════════════════════════
  let goalsInitialized = false;

  function renderGoals() {
    const container = document.getElementById('goals-list');
    const emptyEl = document.getElementById('goals-empty');
    const goals = Store.getGoals();

    if (goals.length === 0) {
      container.innerHTML = '';
      emptyEl.style.display = 'block';
      container.appendChild(emptyEl);
    } else {
      emptyEl.style.display = 'none';
      container.innerHTML = goals.map(g => {
        const pct = g.target > 0 ? Math.min((g.saved / g.target) * 100, 100) : 0;
        const remaining = g.target - g.saved;
        let level = 'safe';
        if (pct >= 80) level = 'safe';
        else if (pct >= 40) level = 'warning';
        else level = 'danger';

        return `
          <div class="budget-item">
            <div class="budget-item__header">
              <span class="budget-item__category">${escapeHtml(g.name)}</span>
              <div class="budget-item__amounts">
                <span class="budget-item__spent">Saved: ${formatCurrency(g.saved)}</span>
                <span class="budget-item__limit">/ ${formatCurrency(g.target)}</span>
                <span class="budget-item__actions">
                  <button class="btn btn--ghost btn-add-saved" data-id="${g.id}">+ Add</button>
                  <button class="btn btn--danger btn-delete-goal" data-id="${g.id}">Remove</button>
                </span>
              </div>
            </div>
            <div class="progress-bar">
              <div class="progress-bar__fill progress-bar__fill--${level}" style="width: ${pct.toFixed(1)}%"></div>
            </div>
            <div class="budget-item__footer">
              <span class="budget-item__percent budget-item__percent--${level}">${pct.toFixed(0)}% reached</span>
              <span class="budget-item__remaining">${remaining > 0 ? formatCurrency(remaining) + ' to go' : 'Goal reached! 🎉'}</span>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.btn-delete-goal').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.deleteGoal(btn.dataset.id);
          Store.logActivity('Deleted a savings goal');
          showToast('Goal removed.', 'info');
          renderGoals();
        });
      });

      container.querySelectorAll('.btn-add-saved').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const goalId = btn.dataset.id;
          const card = btn.closest('.budget-item');

          // If an inline input already exists on this card, don't add another
          if (card.querySelector('.goal-inline-input')) return;

          // Create inline input row
          const inputRow = document.createElement('div');
          inputRow.className = 'goal-inline-input';
          inputRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin-top:12px;padding-top:12px;border-top:1px solid var(--border-subtle);';
          inputRow.innerHTML = `
            <span style="color:var(--text-secondary);font-size:0.85rem;">Add ₹</span>
            <input type="number" class="form-input" id="goal-add-input-${goalId}" placeholder="Amount" min="1" style="flex:1;max-width:180px;padding:8px 12px;font-size:0.9rem;">
            <button class="btn btn--primary btn--sm goal-confirm-add" data-id="${goalId}">Save</button>
            <button class="btn btn--ghost goal-cancel-add" style="padding:6px 10px;font-size:0.8rem;">Cancel</button>
          `;
          card.appendChild(inputRow);

          const input = inputRow.querySelector('input');
          input.focus();

          // Confirm handler
          inputRow.querySelector('.goal-confirm-add').addEventListener('click', () => {
            const amt = parseFloat(input.value);
            if (!amt || amt <= 0) { showToast('Enter a valid amount.', 'error'); return; }
            const goal = Store.getGoals().find(g => g.id === goalId);
            if (goal) {
              Store.updateGoalSaved(goalId, goal.saved + amt);
              Store.logActivity(`Added ${formatCurrency(amt)} to goal "${goal.name}"`);
              showToast(`Added ${formatCurrency(amt)} to savings!`, 'success');
              renderGoals();
            }
          });

          // Cancel handler
          inputRow.querySelector('.goal-cancel-add').addEventListener('click', () => {
            inputRow.remove();
          });

          // Enter key support
          input.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              inputRow.querySelector('.goal-confirm-add').click();
            }
          });
        });
      });
    }

    if (!goalsInitialized) {
      goalsInitialized = true;
      document.getElementById('goal-add-btn').addEventListener('click', () => {
        const name = document.getElementById('goal-name').value.trim();
        const target = parseFloat(document.getElementById('goal-target').value);
        if (!name) { showToast('Enter a goal name.', 'error'); return; }
        if (!target || target <= 0) { showToast('Enter a valid target.', 'error'); return; }
        Store.addGoal({ name, target });
        Store.logActivity(`Created savings goal "${name}" for ${formatCurrency(target)}`);
        document.getElementById('goal-name').value = '';
        document.getElementById('goal-target').value = '';
        showToast(`Goal "${name}" created!`, 'success');
        renderGoals();
      });
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 9 — BILL SPLITTER
  // ═══════════════════════════════════════════════
  let splitInitialized = false;

  function initBillSplitter() {
    if (splitInitialized) return;
    splitInitialized = true;

    document.getElementById('split-calc-btn').addEventListener('click', () => {
      const total = parseFloat(document.getElementById('split-total').value);
      const people = parseInt(document.getElementById('split-people').value);
      const tipPct = parseFloat(document.getElementById('split-tip').value) || 0;

      if (!total || total <= 0) { showToast('Enter a valid total.', 'error'); return; }
      if (!people || people < 1) { showToast('Enter number of people.', 'error'); return; }

      const tipAmt = total * (tipPct / 100);
      const grand = total + tipAmt;
      const perPerson = grand / people;

      document.getElementById('split-res-total').textContent = formatCurrency(total);
      document.getElementById('split-res-grand').textContent = formatCurrency(grand);
      document.getElementById('split-res-per').textContent = formatCurrency(perPerson);

      const tipRow = document.getElementById('split-tip-row');
      if (tipPct > 0) {
        tipRow.style.display = 'flex';
        document.getElementById('split-res-tip').textContent = formatCurrency(tipAmt) + ` (${tipPct}%)`;
      } else {
        tipRow.style.display = 'none';
      }

      document.getElementById('split-result').style.display = 'block';
    });
  }

  // ═══════════════════════════════════════════════
  //  PAGE 10 — SAVINGS CALCULATOR
  // ═══════════════════════════════════════════════
  let calcInitialized = false;

  function initSavingsCalc() {
    if (calcInitialized) return;
    calcInitialized = true;

    // Toggle buttons
    const toggleBtns = document.querySelectorAll('#calc-type-toggle .type-btn');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('calc-compute-btn').addEventListener('click', () => {
      const P = parseFloat(document.getElementById('calc-principal').value);
      const R = parseFloat(document.getElementById('calc-rate').value);
      const T = parseFloat(document.getElementById('calc-time').value);
      const type = document.querySelector('#calc-type-toggle .type-btn.active').dataset.calcType;

      if (!P || P <= 0) { showToast('Enter a valid principal.', 'error'); return; }
      if (!R || R <= 0) { showToast('Enter a valid rate.', 'error'); return; }
      if (!T || T <= 0) { showToast('Enter a valid time.', 'error'); return; }

      let interest, maturity;
      if (type === 'simple') {
        interest = P * R * T / 100;
        maturity = P + interest;
      } else {
        maturity = P * Math.pow(1 + R / 100, T);
        interest = maturity - P;
      }

      document.getElementById('calc-res-principal').textContent = formatCurrency(P);
      document.getElementById('calc-res-interest').textContent = formatCurrency(interest);
      document.getElementById('calc-res-maturity').textContent = formatCurrency(maturity);
      document.getElementById('calc-res-type').textContent = type === 'simple' ? 'Simple Interest' : 'Compound Interest (yearly)';
      document.getElementById('calc-res-duration').textContent = T + (T === 1 ? ' year' : ' years') + ` at ${R}% p.a.`;

      document.getElementById('calc-result-card').style.display = 'block';
    });
  }

  // ═══════════════════════════════════════════════
  //  PAGE 11 — DEBT & LOAN TRACKER
  // ═══════════════════════════════════════════════
  let debtInitialized = false;

  function renderDebtTracker() {
    const debts = Store.getDebts();
    const tbody = document.getElementById('debt-tbody');
    const tableWrap = document.getElementById('debt-table-wrap');
    const emptyEl = document.getElementById('debt-empty');
    const summaryEl = document.getElementById('debt-summary');

    // Toggle buttons
    if (!debtInitialized) {
      const toggleBtns = document.querySelectorAll('[data-debt-type]');
      toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          toggleBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });
    }

    if (debts.length === 0) {
      tableWrap.style.display = 'none';
      emptyEl.style.display = 'block';
      summaryEl.innerHTML = '';
    } else {
      emptyEl.style.display = 'none';
      tableWrap.style.display = 'block';

      const totalLent = debts.filter(d => d.type === 'lent').reduce((s, d) => s + parseFloat(d.amount), 0);
      const totalBorrowed = debts.filter(d => d.type === 'borrowed').reduce((s, d) => s + parseFloat(d.amount), 0);
      const net = totalLent - totalBorrowed;

      summaryEl.innerHTML = `
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Lent</div>
          <div class="bills-summary-card__value" style="color:var(--accent-green)">${formatCurrency(totalLent)}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Borrowed</div>
          <div class="bills-summary-card__value" style="color:var(--accent-magenta)">${formatCurrency(totalBorrowed)}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Net Position</div>
          <div class="bills-summary-card__value" style="color:var(--accent-cyan)">${formatCurrency(net)}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Entries</div>
          <div class="bills-summary-card__value">${debts.length}</div>
        </div>
      `;

      tbody.innerHTML = debts.map(d => `
        <tr>
          <td>${escapeHtml(d.person)}</td>
          <td><span class="type-badge type-badge--${d.type === 'lent' ? 'income' : 'expense'}">${d.type === 'lent' ? 'I Lent' : 'I Borrowed'}</span></td>
          <td class="amount--${d.type === 'lent' ? 'income' : 'expense'}">${formatCurrency(d.amount)}</td>
          <td>${escapeHtml(d.note || '—')}</td>
          <td>${formatDate(d.date)}</td>
          <td><button class="btn btn--danger btn-delete-debt" data-id="${d.id}">Delete</button></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.btn-delete-debt').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.deleteDebt(btn.dataset.id);
          Store.logActivity('Deleted a debt entry');
          showToast('Entry removed.', 'info');
          renderDebtTracker();
        });
      });
    }

    if (!debtInitialized) {
      debtInitialized = true;
      document.getElementById('debt-add-btn').addEventListener('click', () => {
        const person = document.getElementById('debt-person').value.trim();
        const amount = parseFloat(document.getElementById('debt-amount').value);
        const type = document.querySelector('[data-debt-type].active').dataset.debtType;
        const note = document.getElementById('debt-note').value.trim();
        if (!person) { showToast('Enter a name.', 'error'); return; }
        if (!amount || amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }
        Store.addDebt({ person, amount, type, note });
        Store.logActivity(`${type === 'lent' ? 'Lent' : 'Borrowed'} ${formatCurrency(amount)} ${type === 'lent' ? 'to' : 'from'} ${person}`);
        document.getElementById('debt-person').value = '';
        document.getElementById('debt-amount').value = '';
        document.getElementById('debt-note').value = '';
        showToast(`Entry added!`, 'success');
        renderDebtTracker();
      });
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 12 — FD / SAVINGS LOG
  // ═══════════════════════════════════════════════
  let fdInitialized = false;

  function renderFDLog() {
    const entries = Store.getFDEntries();
    const tbody = document.getElementById('fd-tbody');
    const tableWrap = document.getElementById('fd-table-wrap');
    const emptyEl = document.getElementById('fd-empty');
    const summaryEl = document.getElementById('fd-summary');

    if (!document.getElementById('fd-date').value) {
      document.getElementById('fd-date').value = getTodayISO();
    }

    if (entries.length === 0) {
      tableWrap.style.display = 'none';
      emptyEl.style.display = 'block';
      summaryEl.innerHTML = '';
    } else {
      emptyEl.style.display = 'none';
      tableWrap.style.display = 'block';

      const totalAmt = entries.reduce((s, e) => s + parseFloat(e.amount), 0);

      summaryEl.innerHTML = `
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Invested</div>
          <div class="bills-summary-card__value">${formatCurrency(totalAmt)}</div>
        </div>
        <div class="bills-summary-card">
          <div class="bills-summary-card__label">Total Entries</div>
          <div class="bills-summary-card__value">${entries.length}</div>
        </div>
      `;

      tbody.innerHTML = entries.map(e => `
        <tr>
          <td>${escapeHtml(e.name)}</td>
          <td class="amount--income">${formatCurrency(e.amount)}</td>
          <td>${e.rate ? e.rate + '%' : '—'}</td>
          <td>${e.tenure ? e.tenure + ' mo' : '—'}</td>
          <td>${formatDate(e.date)}</td>
          <td>${escapeHtml(e.note || '—')}</td>
          <td><button class="btn btn--danger btn-delete-fd" data-id="${e.id}">Delete</button></td>
        </tr>
      `).join('');

      tbody.querySelectorAll('.btn-delete-fd').forEach(btn => {
        btn.addEventListener('click', () => {
          Store.deleteFDEntry(btn.dataset.id);
          Store.logActivity('Deleted an FD/savings entry');
          showToast('Entry removed.', 'info');
          renderFDLog();
        });
      });
    }

    if (!fdInitialized) {
      fdInitialized = true;
      document.getElementById('fd-add-btn').addEventListener('click', () => {
        const name = document.getElementById('fd-name').value.trim();
        const amount = parseFloat(document.getElementById('fd-amount').value);
        const date = document.getElementById('fd-date').value;
        const rate = parseFloat(document.getElementById('fd-rate').value) || null;
        const tenure = parseInt(document.getElementById('fd-tenure').value) || null;
        const note = document.getElementById('fd-note').value.trim();
        if (!name) { showToast('Enter bank/account name.', 'error'); return; }
        if (!amount || amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }
        if (!date) { showToast('Select a date.', 'error'); return; }
        Store.addFDEntry({ name, amount, date, rate, tenure, note });
        Store.logActivity(`Added FD entry: ${formatCurrency(amount)} at ${name}`);
        document.getElementById('fd-name').value = '';
        document.getElementById('fd-amount').value = '';
        document.getElementById('fd-rate').value = '';
        document.getElementById('fd-tenure').value = '';
        document.getElementById('fd-note').value = '';
        showToast(`FD entry added!`, 'success');
        renderFDLog();
      });
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 13 — EXPORT DATA
  // ═══════════════════════════════════════════════
  let exportInitialized = false;

  function renderExportData() {
    if (!exportInitialized) {
      exportInitialized = true;
      document.getElementById('export-csv-btn').addEventListener('click', () => {
        const txs = Store.getTransactions();
        if (txs.length === 0) {
          showToast('No transactions to export.', 'error');
          return;
        }

        // Build CSV
        let csvContent = "Date,Type,Category,Amount,Note\n";
        txs.forEach(t => {
          const type = t.type === 'income' ? 'Income' : 'Expense';
          const note = t.note ? `"${t.note.replace(/"/g, '""')}"` : '';
          const category = `"${t.category.replace(/"/g, '""')}"`;
          csvContent += `${t.date},${type},${category},${t.amount},${note}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'expense_tracker_export_' + getTodayISO() + '.csv';
        a.click();
        URL.revokeObjectURL(url);
        Store.logActivity('Exported transactions as CSV');
        showToast('CSV downloaded!', 'success');
      });
    }
  }

  // ═══════════════════════════════════════════════
  //  PAGE 14 — SETTINGS
  // ═══════════════════════════════════════════════
  let settingsInitialized = false;

  function renderSettings() {
    if (!settingsInitialized) {
      settingsInitialized = true;

      const themeSelect = document.getElementById('settings-theme-color');
      themeSelect.value = Store.load().themeColor || 'cyan';
      themeSelect.addEventListener('change', (e) => {
        Store.setTheme(e.target.value);
      });

      const wipePanel = document.getElementById('wipe-confirm-panel');
      document.getElementById('settings-wipe-data').addEventListener('click', () => {
        wipePanel.style.display = 'block';
      });
      document.getElementById('wipe-confirm-yes').addEventListener('click', () => {
        localStorage.clear();
        window.location.reload();
      });
      document.getElementById('wipe-confirm-cancel').addEventListener('click', () => {
        wipePanel.style.display = 'none';
      });
    }
  }

  // ── Helpers ──
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ── Init ──
  document.addEventListener('DOMContentLoaded', () => {
    Store.load();
    Router.init();
  });

})();
