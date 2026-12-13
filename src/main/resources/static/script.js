
const API_URL = "/api/expenses";


// ======================================
// DARK MODE / LIGHT MODE
// ======================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {

    if (theme === "dark") {

        document.body.classList.add("dark-mode");

        themeToggle.textContent = "☀️ Light Mode";

    } else {

        document.body.classList.remove("dark-mode");

        themeToggle.textContent = "🌙 Dark Mode";
    }
}

// Load saved theme
const savedTheme =
    localStorage.getItem("expenseTrackerTheme") || "light";

applyTheme(savedTheme);

// Toggle theme
themeToggle.addEventListener("click", function() {

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    const newTheme = isDarkMode ? "light" : "dark";

    localStorage.setItem("expenseTrackerTheme", newTheme);

    applyTheme(newTheme);
});


// ======================================
// EXPENSE CHART
// ======================================

let expenseChart = null;

function updateExpenseChart(data) {

    const canvas = document.getElementById("expenseChart");

    if (!canvas || typeof Chart === "undefined") {
        console.error("Chart.js or chart canvas not found.");
        return;
    }

    const categories = [
        "Food",
        "Travel",
        "Shopping",
        "Education"
    ];

    const amounts = categories.map(category =>
        Number(data[category] || 0)
    );

    if (expenseChart) {

        expenseChart.data.datasets[0].data = amounts;

        expenseChart.options.plugins.legend.labels.color =
            document.body.classList.contains("dark-mode")
                ? "#f1f5f9"
                : "#334155";

        expenseChart.update();

        return;
    }

    expenseChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: categories,

            datasets: [{

                label: "Expenses",

                data: amounts,

                backgroundColor: [
                    "#3b82f6",
                    "#22c55e",
                    "#f97316",
                    "#a855f7"
                ],

                borderColor: "#ffffff",

                borderWidth: 3,

                hoverOffset: 10
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        color: document.body.classList.contains("dark-mode")
                            ? "#f1f5f9"
                            : "#334155",

                        padding: 20,

                        usePointStyle: true
                    }
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return context.label + ": ₹" +
                                Number(context.raw).toFixed(2);
                        }
                    }
                }
            }
        }
    });
}


// ======================================
// LOAD AND DISPLAY EXPENSES
// ======================================

async function loadExpenses() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load expenses");
        }

        const expenses = await response.json();

        displayExpenses(expenses);

        await loadTotal();

        await loadCategorySummary();

    } catch (error) {

        console.error(error);

        alert(error.message);
    }
}


// ======================================
// DISPLAY EXPENSES IN TABLE
// ======================================

function displayExpenses(expenses) {

    const table = document.getElementById("expenseTable");

    table.innerHTML = "";

    if (expenses.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = "No expenses found.";

        cell.className = "empty-message";

        row.appendChild(cell);

        table.appendChild(row);

        return;
    }

    expenses.forEach(expense => {

        const row = document.createElement("tr");

        const values = [
            expense.id,
            expense.title,
            "₹" + Number(expense.amount).toFixed(2),
            expense.category,
            expense.expenseDate
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        // Action buttons
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "action-btn edit-btn";

        editButton.onclick = () => editExpense(expense);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "action-btn delete-btn";

        deleteButton.onclick = () => deleteExpense(expense.id);

        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);
    });
}


// ======================================
// LOAD TOTAL EXPENSES
// ======================================

async function loadTotal() {

    try {

        const response = await fetch(
            API_URL + "/summary/total"
        );

        if (!response.ok) {
            throw new Error("Unable to load total");
        }

        const data = await response.json();

        document.getElementById("totalExpenses").textContent =
            "₹" + Number(data.totalExpenses || 0).toFixed(2);

    } catch (error) {

        console.error(error);
    }
}


// ======================================
// LOAD CATEGORY SUMMARY AND CHART
// ======================================

async function loadCategorySummary() {

    try {

        const response = await fetch(
            API_URL + "/summary/category"
        );

        if (!response.ok) {
            throw new Error("Unable to load category summary");
        }

        const data = await response.json();

        const categories = [
            "Food",
            "Travel",
            "Shopping",
            "Education"
        ];

        const categoryTable =
            document.getElementById("categorySummary");

        if (categoryTable) {
            categoryTable.innerHTML = "";
        }

        const cardIds = {

            Food: "foodTotal",

            Travel: "travelTotal",

            Shopping: "shoppingTotal"
        };

        categories.forEach(category => {

            const amount = Number(data[category] || 0);

            // Update dashboard cards
            if (cardIds[category]) {

                const card = document.getElementById(
                    cardIds[category]
                );

                if (card) {

                    card.textContent =
                        "₹" + amount.toFixed(2);
                }
            }

            // Update category table
            if (categoryTable) {

                const row = document.createElement("tr");

                const nameCell = document.createElement("td");

                nameCell.textContent = category;

                const amountCell = document.createElement("td");

                amountCell.textContent =
                    "₹" + amount.toFixed(2);

                row.append(nameCell, amountCell);

                categoryTable.appendChild(row);
            }
        });

        // Update chart
        updateExpenseChart(data);

    } catch (error) {

        console.error(error);
    }
}


// ======================================
// ADD NEW EXPENSE
// ======================================

document.getElementById("expenseForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const expense = {

            title: document.getElementById("title").value.trim(),

            amount: Number(
                document.getElementById("amount").value
            ),

            category: document.getElementById("category").value,

            description: document.getElementById("description").value.trim(),

            expenseDate: document.getElementById("expenseDate").value
        };

        if (
            !expense.title ||
            !Number.isFinite(expense.amount) ||
            expense.amount <= 0 ||
            !expense.category ||
            !expense.expenseDate
        ) {

            alert("Please enter valid expense details.");

            return;
        }

        try {

            const response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(expense)
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            alert("Expense added successfully!");

            this.reset();

            await loadExpenses();

        } catch (error) {

            alert("Error: " + error.message);
        }
    });


// ======================================
// SEARCH EXPENSE BY ID
// ======================================

document.getElementById("searchBtn")
    .addEventListener("click", async function() {

        const id = document.getElementById("searchId").value.trim();

        const message =
            document.getElementById("searchMessage");

        if (
            !id ||
            !Number.isInteger(Number(id)) ||
            Number(id) < 1
        ) {

            message.textContent =
                "Please enter a valid expense ID.";

            return;
        }

        try {

            const response = await fetch(`${API_URL}/${id}`);

            if (!response.ok) {
                throw new Error("Expense not found");
            }

            const expense = await response.json();

            displayExpenses([expense]);

            message.textContent =
                "Expense found successfully!";

        } catch (error) {

            displayExpenses([]);

            message.textContent = error.message;
        }
    });


// ======================================
// SHOW ALL EXPENSES
// ======================================

document.getElementById("showAllBtn")
    .addEventListener("click", function() {

        document.getElementById("searchId").value = "";

        document.getElementById("searchMessage").textContent = "";

        loadExpenses();
    });


// ======================================
// EDIT EXPENSE
// ======================================

async function editExpense(expense) {

    const title = prompt(
        "Enter new title:",
        expense.title
    );

    if (title === null) return;

    const amount = prompt(
        "Enter new amount:",
        expense.amount
    );

    if (amount === null) return;

    const category = prompt(
        "Enter category (Food, Travel, Shopping, Education):",
        expense.category
    );

    if (category === null) return;

    const description = prompt(
        "Enter new description:",
        expense.description || ""
    );

    if (description === null) return;

    const expenseDate = prompt(
        "Enter date (YYYY-MM-DD):",
        expense.expenseDate
    );

    if (expenseDate === null) return;

    const allowedCategories = [
        "Food",
        "Travel",
        "Shopping",
        "Education"
    ];

    const updatedExpense = {

        title: title.trim(),

        amount: Number(amount),

        category: category.trim(),

        description: description.trim(),

        expenseDate: expenseDate.trim()
    };

    if (
        !updatedExpense.title ||
        !Number.isFinite(updatedExpense.amount) ||
        updatedExpense.amount <= 0 ||
        !allowedCategories.includes(updatedExpense.category) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(updatedExpense.expenseDate)
    ) {

        alert("Please enter valid expense details.");

        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/${expense.id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(updatedExpense)
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update expense");
        }

        alert("Expense updated successfully!");

        await loadExpenses();

    } catch (error) {

        alert(error.message);
    }
}


// ======================================
// DELETE EXPENSE
// ======================================

async function deleteExpense(id) {

    const confirmed = confirm(
        "Are you sure you want to delete expense ID " + id + "?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok && response.status !== 204) {
            throw new Error("Unable to delete expense");
        }

        alert("Expense deleted successfully!");

        await loadExpenses();

    } catch (error) {

        alert(error.message);
    }
}


// ======================================
// LOAD DASHBOARD WHEN PAGE OPENS
// ======================================

loadExpenses();
