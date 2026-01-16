// Main Application Controller

let currentDate = new Date().toISOString().split('T')[0];

// Initialize application
function initApp() {
    // Check authentication
    if (!window.auth || !window.auth.checkAuth()) {
        return;
    }

    // Initialize user's categories
    if (window.expense) {
        window.expense.initializeCategories();
    }

    // Set current date as default
    const dateInput = document.getElementById('dateSelector');
    if (dateInput) {
        dateInput.value = currentDate;
        dateInput.addEventListener('change', function() {
            currentDate = this.value;
            loadDashboardData(currentDate);
        });
    }

    // Set expense date to current date
    const expenseDateInput = document.getElementById('expenseDate');
    if (expenseDateInput) {
        expenseDateInput.value = currentDate;
        expenseDateInput.max = new Date().toISOString().split('T')[0];
    }

    // Load initial data
    loadDashboardData(currentDate);
    populateCategorySelects();
    setupEventListeners();
    updateWelcomeMessage();
}

// Setup event listeners
function setupEventListeners() {
    // Add expense form
    const addExpenseForm = document.getElementById('addExpenseForm');
    if (addExpenseForm) {
        addExpenseForm.addEventListener('submit', handleAddExpense);
    }

    // Edit expense form
    const editExpenseForm = document.getElementById('editExpenseForm');
    if (editExpenseForm) {
        editExpenseForm.addEventListener('submit', handleEditExpense);
    }
}

// Update welcome message
function updateWelcomeMessage() {
    const session = window.auth.getSession();
    const welcomeMsg = document.getElementById('welcomeMessage');
    if (welcomeMsg && session) {
        welcomeMsg.textContent = `Welcome back, ${session.fullName || session.username}!`;
    }
}

// Load dashboard data for selected date
function loadDashboardData(date) {
    if (!window.expense) return;

    // Load daily expenses
    loadDailyExpenses(date);

    // Load today's total
    const today = new Date().toISOString().split('T')[0];
    const todayTotal = window.expense.getTotalByDate(today);
    const todayTotalEl = document.getElementById('todayTotal');
    if (todayTotalEl) {
        todayTotalEl.textContent = `$${todayTotal.toFixed(2)}`;
    }

    // Load month total
    const monthTotal = window.expense.getMonthTotal();
    const monthTotalEl = document.getElementById('monthTotal');
    if (monthTotalEl) {
        monthTotalEl.textContent = `$${monthTotal.toFixed(2)}`;
    }

    // Update chart
    if (window.chartUtils) {
        if (!window.chartUtils.initExpenseChart('expenseChart', date)) {
            window.chartUtils.updateExpenseChart(date);
        }

        // Update highest category
        const highest = window.chartUtils.getHighestExpenseCategory(date);
        const highestCategoryName = document.getElementById('highestCategoryName');
        if (highestCategoryName) {
            if (highest) {
                highestCategoryName.textContent = `${highest.name}: $${highest.amount.toFixed(2)}`;
                highestCategoryName.style.color = highest.color;
            } else {
                highestCategoryName.textContent = 'No expenses yet';
                highestCategoryName.style.color = '#ffffff';
            }
        }
    }
}

// Load daily expenses list
function loadDailyExpenses(date) {
    const expenses = window.expense.getExpensesByDate(date);
    const categories = window.expense.getCategories();
    const dailyTotal = window.expense.getTotalByDate(date);
    
    const dailyTotalEl = document.getElementById('dailyTotal');
    if (dailyTotalEl) {
        dailyTotalEl.textContent = `$${dailyTotal.toFixed(2)}`;
    }

    const expensesList = document.getElementById('dailyExpensesList');
    if (!expensesList) return;

    if (expenses.length === 0) {
        expensesList.innerHTML = '<p class="text-white/70 text-center py-8">No expenses for this date</p>';
        return;
    }

    // Sort by timestamp (newest first)
    expenses.sort((a, b) => b.timestamp - a.timestamp);

    expensesList.innerHTML = expenses.map(expense => {
        const category = categories.find(c => c.id === expense.category);
        const categoryName = category ? category.name : expense.category;
        const categoryColor = category ? category.color : '#6b7280';

        return `
            <div class="rounded-lg bg-white/10 p-4 border border-white/20 flex items-center justify-between">
                <div class="flex-1">
                    <div class="flex items-center gap-3 mb-1">
                        <span class="px-3 py-1 rounded-full text-sm font-medium text-white" style="background-color: ${categoryColor}40; border: 1px solid ${categoryColor}80;">
                            ${categoryName}
                        </span>
                        <span class="text-lg font-bold text-white">$${expense.amount.toFixed(2)}</span>
                    </div>
                    ${expense.description ? `<p class="text-white/70 text-sm">${escapeHtml(expense.description)}</p>` : ''}
                </div>
                <div class="flex gap-2 ml-4">
                    <button
                        onclick="openEditExpenseModal('${expense.id}')"
                        class="px-3 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-white border border-blue-300/50 transition text-sm"
                    >
                        Edit
                    </button>
                    <button
                        onclick="deleteExpense('${expense.id}')"
                        class="px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white border border-red-300/50 transition text-sm"
                    >
                        Delete
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Handle add expense
function handleAddExpense(e) {
    e.preventDefault();

    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const category = document.getElementById('expenseCategory').value;
    const description = document.getElementById('expenseDescription').value;
    const date = document.getElementById('expenseDate').value;

    if (!amount || !category || !date) {
        alert('Please fill in all required fields');
        return;
    }

    window.expense.addExpense({
        amount: amount,
        category: category,
        description: description,
        date: date
    });

    // Reset form
    document.getElementById('addExpenseForm').reset();
    document.getElementById('expenseDate').value = currentDate;
    document.getElementById('expenseDate').max = new Date().toISOString().split('T')[0];

    // Reload data
    loadDashboardData(currentDate);
}

// Handle edit expense
function handleEditExpense(e) {
    e.preventDefault();

    const expenseId = document.getElementById('editExpenseId').value;
    const amount = parseFloat(document.getElementById('editExpenseAmount').value);
    const category = document.getElementById('editExpenseCategory').value;
    const description = document.getElementById('editExpenseDescription').value;
    const date = document.getElementById('editExpenseDate').value;

    window.expense.updateExpense(expenseId, {
        amount: amount,
        category: category,
        description: description,
        date: date
    });

    closeEditExpenseModal();
    loadDashboardData(currentDate);
}

// Delete expense
function deleteExpense(expenseId) {
    if (confirm('Are you sure you want to delete this expense?')) {
        window.expense.deleteExpense(expenseId);
        loadDashboardData(currentDate);
    }
}

// Open edit expense modal
function openEditExpenseModal(expenseId) {
    const expenses = window.expense.getExpenses();
    const expense = expenses.find(e => e.id === expenseId);

    if (!expense) return;

    document.getElementById('editExpenseId').value = expense.id;
    document.getElementById('editExpenseAmount').value = expense.amount;
    document.getElementById('editExpenseDescription').value = expense.description || '';
    document.getElementById('editExpenseDate').value = expense.date;

    // Populate category select
    populateCategorySelect('editExpenseCategory', expense.category);

    // Show modal
    document.getElementById('editExpenseModal').classList.remove('hidden');
}

// Close edit expense modal
function closeEditExpenseModal() {
    document.getElementById('editExpenseModal').classList.add('hidden');
}

// Populate category selects
function populateCategorySelects() {
    populateCategorySelect('expenseCategory');
    populateCategorySelect('editExpenseCategory');
}

function populateCategorySelect(selectId, selectedCategory = '') {
    const select = document.getElementById(selectId);
    if (!select) return;

    const categories = window.expense.getCategories();
    
    select.innerHTML = '<option value="" class="bg-purple-600">Select Category</option>' +
        categories.map(cat => {
            const selected = cat.id === selectedCategory ? 'selected' : '';
            return `<option value="${cat.id}" ${selected} class="bg-purple-600" style="color: ${cat.color};">${cat.name}</option>`;
        }).join('');
}

// Category management
function openCategoryModal() {
    loadCategoryList();
    document.getElementById('categoryModal').classList.remove('hidden');
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.add('hidden');
}

function loadCategoryList() {
    const categories = window.expense.getCategories();
    const categoryList = document.getElementById('categoryList');
    if (!categoryList) return;

    categoryList.innerHTML = categories.map(category => {
        const isDefault = window.expense.DEFAULT_CATEGORIES?.some(c => c.id === category.id);
        return `
            <div class="rounded-lg bg-white/10 p-4 border border-white/20 flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-4 h-4 rounded-full" style="background-color: ${category.color};"></div>
                    <span class="text-white font-medium">${category.name}</span>
                    ${isDefault ? '<span class="text-xs text-white/50">(Default)</span>' : ''}
                </div>
                ${!isDefault ? `
                    <button
                        onclick="deleteCategory('${category.id}')"
                        class="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white border border-red-300/50 transition text-sm"
                    >
                        Delete
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
}

function addNewCategory() {
    const name = document.getElementById('newCategoryName').value.trim();
    const color = document.getElementById('newCategoryColor').value;

    if (!name) {
        alert('Please enter a category name');
        return;
    }

    const category = window.expense.addCategory(name, color);
    if (!category) {
        alert('Category already exists');
        return;
    }

    document.getElementById('newCategoryName').value = '';
    populateCategorySelects();
    loadCategoryList();
}

function deleteCategory(categoryId) {
    if (confirm('Are you sure you want to delete this category? Expenses in this category will be moved to "Others".')) {
        window.expense.deleteCategory(categoryId);
        populateCategorySelects();
        loadCategoryList();
        loadDashboardData(currentDate);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Close modals when clicking outside
document.addEventListener('click', function(e) {
    const categoryModal = document.getElementById('categoryModal');
    const editExpenseModal = document.getElementById('editExpenseModal');

    if (categoryModal && e.target === categoryModal) {
        closeCategoryModal();
    }
    if (editExpenseModal && e.target === editExpenseModal) {
        closeEditExpenseModal();
    }
});

// Wait for all dependencies to load
function waitForDependencies(callback, maxAttempts = 50) {
    let attempts = 0;
    const checkDependencies = () => {
        if (window.auth && window.expense && window.chartUtils && typeof Chart !== 'undefined') {
            callback();
        } else if (attempts < maxAttempts) {
            attempts++;
            setTimeout(checkDependencies, 100);
        } else {
            console.error('Failed to load all dependencies');
            alert('Some scripts failed to load. Please refresh the page.');
        }
    };
    checkDependencies();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        waitForDependencies(initApp);
    });
} else {
    waitForDependencies(initApp);
}

// Export functions for global use
window.openEditExpenseModal = openEditExpenseModal;
window.closeEditExpenseModal = closeEditExpenseModal;
window.deleteExpense = deleteExpense;
window.openCategoryModal = openCategoryModal;
window.closeCategoryModal = closeCategoryModal;
window.addNewCategory = addNewCategory;
window.deleteCategory = deleteCategory;
