// Chart.js utilities for expense analytics

let expenseChart = null;

// Initialize donut chart
function initExpenseChart(canvasId, date) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    // Destroy existing chart if it exists
    if (expenseChart) {
        expenseChart.destroy();
    }

    // Get expense data for the date
    const expenses = window.expense.getExpensesByDate(date);
    const categories = window.expense.getCategories();
    
    // Calculate totals by category
    const categoryTotals = {};
    expenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });

    // Prepare data for chart
    const labels = [];
    const data = [];
    const backgroundColors = [];

    // Sort categories by amount (highest first)
    const sortedCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1]);

    sortedCategories.forEach(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            labels.push(category.name);
            data.push(amount);
            backgroundColors.push(category.color);
        }
    });

    // If no expenses, show empty state
    if (data.length === 0) {
        labels.push('No expenses');
        data.push(1);
        backgroundColors.push('#6b7280');
    }

    // Create donut chart
    const ctx = canvas.getContext('2d');
    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 2,
                borderColor: 'rgba(255, 255, 255, 0.1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#ffffff',
                        padding: 15,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                            return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });

    return expenseChart;
}

// Update chart with new data
function updateExpenseChart(date) {
    if (!expenseChart) {
        initExpenseChart('expenseChart', date);
        return;
    }

    const expenses = window.expense.getExpensesByDate(date);
    const categories = window.expense.getCategories();
    
    // Calculate totals by category
    const categoryTotals = {};
    expenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });

    // Prepare data for chart
    const labels = [];
    const data = [];
    const backgroundColors = [];

    // Sort categories by amount (highest first)
    const sortedCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1]);

    sortedCategories.forEach(([categoryId, amount]) => {
        const category = categories.find(c => c.id === categoryId);
        if (category) {
            labels.push(category.name);
            data.push(amount);
            backgroundColors.push(category.color);
        }
    });

    // Update chart data
    if (data.length === 0) {
        labels.push('No expenses');
        data.push(1);
        backgroundColors.push('#6b7280');
    }

    expenseChart.data.labels = labels;
    expenseChart.data.datasets[0].data = data;
    expenseChart.data.datasets[0].backgroundColor = backgroundColors;
    expenseChart.update();
}

// Get highest expense category
function getHighestExpenseCategory(date) {
    const expenses = window.expense.getExpensesByDate(date);
    const categories = window.expense.getCategories();
    
    const categoryTotals = {};
    expenses.forEach(expense => {
        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }
        categoryTotals[expense.category] += expense.amount;
    });

    if (Object.keys(categoryTotals).length === 0) {
        return null;
    }

    const highest = Object.entries(categoryTotals)
        .reduce((max, [cat, amount]) => amount > max.amount ? { category: cat, amount } : max, { category: '', amount: 0 });

    const category = categories.find(c => c.id === highest.category);
    return {
        name: category ? category.name : highest.category,
        amount: highest.amount,
        color: category ? category.color : '#6b7280'
    };
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.chartUtils = {
        initExpenseChart,
        updateExpenseChart,
        getHighestExpenseCategory
    };
}
