// Expense Management Utilities

// Default categories
const DEFAULT_CATEGORIES = [
    { id: 'food', name: 'Food', color: '#ef4444' },
    { id: 'transport', name: 'Transport', color: '#3b82f6' },
    { id: 'education', name: 'Education', color: '#10b981' },
    { id: 'movie', name: 'Movie', color: '#8b5cf6' },
    { id: 'entertainment', name: 'Entertainment', color: '#f59e0b' },
    { id: 'shopping', name: 'Shopping', color: '#ec4899' },
    { id: 'bills', name: 'Bills', color: '#14b8a6' },
    { id: 'others', name: 'Others', color: '#6b7280' }
];

// Get current username from session
function getCurrentUsername() {
    const session = localStorage.getItem('expenseTrackerSession');
    if (session) {
        const user = JSON.parse(session);
        return user.username;
    }
    return null;
}

// Get expenses for current user
function getExpenses() {
    const username = getCurrentUsername();
    if (!username) return [];
    
    const key = `expenses_${username}`;
    const expenses = localStorage.getItem(key);
    return expenses ? JSON.parse(expenses) : [];
}

// Save expenses for current user
function saveExpenses(expenses) {
    const username = getCurrentUsername();
    if (!username) return false;
    
    const key = `expenses_${username}`;
    localStorage.setItem(key, JSON.stringify(expenses));
    return true;
}

// Get categories for current user
function getCategories() {
    const username = getCurrentUsername();
    if (!username) return DEFAULT_CATEGORIES;
    
    const key = `categories_${username}`;
    const categories = localStorage.getItem(key);
    return categories ? JSON.parse(categories) : DEFAULT_CATEGORIES;
}

// Save categories for current user
function saveCategories(categories) {
    const username = getCurrentUsername();
    if (!username) return false;
    
    const key = `categories_${username}`;
    localStorage.setItem(key, JSON.stringify(categories));
    return true;
}

// Initialize categories for new user
function initializeCategories() {
    const categories = getCategories();
    if (categories.length === 0) {
        saveCategories(DEFAULT_CATEGORIES);
    }
}

// Add a new expense
function addExpense(expenseData) {
    const expenses = getExpenses();
    const newExpense = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        date: expenseData.date || new Date().toISOString().split('T')[0],
        description: expenseData.description || '',
        timestamp: Date.now()
    };
    
    expenses.push(newExpense);
    saveExpenses(expenses);
    return newExpense;
}

// Update an expense
function updateExpense(expenseId, expenseData) {
    const expenses = getExpenses();
    const index = expenses.findIndex(e => e.id === expenseId);
    
    if (index === -1) return null;
    
    expenses[index] = {
        ...expenses[index],
        amount: parseFloat(expenseData.amount),
        category: expenseData.category,
        date: expenseData.date,
        description: expenseData.description || '',
    };
    
    saveExpenses(expenses);
    return expenses[index];
}

// Delete an expense
function deleteExpense(expenseId) {
    const expenses = getExpenses();
    const filtered = expenses.filter(e => e.id !== expenseId);
    saveExpenses(filtered);
    return true;
}

// Get expenses for a specific date
function getExpensesByDate(date) {
    const expenses = getExpenses();
    return expenses.filter(e => e.date === date);
}

// Get total expenses for a specific date
function getTotalByDate(date) {
    const expenses = getExpensesByDate(date);
    return expenses.reduce((total, expense) => total + expense.amount, 0);
}

// Get expenses by category for a date range
function getExpensesByCategory(startDate, endDate) {
    const expenses = getExpenses();
    const filtered = expenses.filter(e => {
        return e.date >= startDate && e.date <= endDate;
    });
    
    const byCategory = {};
    filtered.forEach(expense => {
        if (!byCategory[expense.category]) {
            byCategory[expense.category] = 0;
        }
        byCategory[expense.category] += expense.amount;
    });
    
    return byCategory;
}

// Get total expenses for current month
function getMonthTotal() {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
    
    const expenses = getExpenses();
    const monthExpenses = expenses.filter(e => e.date >= firstDay && e.date <= lastDay);
    return monthExpenses.reduce((total, expense) => total + expense.amount, 0);
}

// Add a new category
function addCategory(categoryName, color) {
    const categories = getCategories();
    const newCategory = {
        id: categoryName.toLowerCase().replace(/\s+/g, '_'),
        name: categoryName,
        color: color || getRandomColor()
    };
    
    // Check if category already exists
    if (categories.find(c => c.id === newCategory.id)) {
        return null;
    }
    
    categories.push(newCategory);
    saveCategories(categories);
    return newCategory;
}

// Update a category
function updateCategory(categoryId, newName, newColor) {
    const categories = getCategories();
    const index = categories.findIndex(c => c.id === categoryId);
    
    if (index === -1) return null;
    
    categories[index].name = newName;
    if (newColor) {
        categories[index].color = newColor;
    }
    
    saveCategories(categories);
    return categories[index];
}

// Delete a category
function deleteCategory(categoryId) {
    const categories = getCategories();
    
    // Don't allow deletion of default categories
    const defaultIds = DEFAULT_CATEGORIES.map(c => c.id);
    if (defaultIds.includes(categoryId)) {
        return false;
    }
    
    const filtered = categories.filter(c => c.id !== categoryId);
    saveCategories(filtered);
    
    // Also update expenses that use this category to "Others"
    const expenses = getExpenses();
    expenses.forEach(expense => {
        if (expense.category === categoryId) {
            expense.category = 'others';
        }
    });
    saveExpenses(expenses);
    
    return true;
}

// Get random color for new categories
function getRandomColor() {
    const colors = [
        '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b',
        '#ec4899', '#14b8a6', '#6b7280', '#f97316', '#06b6d4'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Format date to YYYY-MM-DD
function formatDate(date) {
    if (typeof date === 'string') return date;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.expense = {
        DEFAULT_CATEGORIES,
        getExpenses,
        addExpense,
        updateExpense,
        deleteExpense,
        getExpensesByDate,
        getTotalByDate,
        getExpensesByCategory,
        getMonthTotal,
        getCategories,
        addCategory,
        updateCategory,
        deleteCategory,
        initializeCategories,
        formatDate
    };
}
