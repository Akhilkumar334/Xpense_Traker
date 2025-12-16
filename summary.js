// ===============================
// SUMMARY PAGE JAVASCRIPT
// ===============================

function loadExpenses() {
    return JSON.parse(localStorage.getItem("expenses")) || [];
}

const expenses = loadExpenses();

// DOM
const totalSpentEl = document.getElementById("total-spent");
const totalCashEl = document.getElementById("total-cash");
const totalOnlineEl = document.getElementById("total-online");

const categoryEls = {
    Food: document.getElementById("cat-food"),
    Travel: document.getElementById("cat-travel"),
    Shopping: document.getElementById("cat-shopping"),
    Bills: document.getElementById("cat-bills"),
    Other: document.getElementById("cat-other")
};

const monthFilter = document.getElementById("summary-month-filter");

// State
const CURRENT_MONTH = new Date().getMonth();
let selectedMonth = CURRENT_MONTH.toString();

// Default to current month
monthFilter.value = selectedMonth;

// Event
monthFilter.addEventListener("change", () => {
    selectedMonth = monthFilter.value;
    calculateSummary();
});

// Init
calculateSummary();


// ---------- LOGIC ----------
function calculateSummary() {
    let filteredExpenses = expenses;

    if (selectedMonth !== "all") {
        filteredExpenses = expenses.filter(
            exp => exp.month === Number(selectedMonth)
        );
    }

    let totalSpent = 0;
    let totalCash = 0;
    let totalOnline = 0;

    const categoryTotals = {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Bills: 0,
        Other: 0
    };

    filteredExpenses.forEach(exp => {
        totalSpent += exp.amount;

        if (exp.payment === "cash") totalCash += exp.amount;
        if (exp.payment === "online") totalOnline += exp.amount;

        if (categoryTotals.hasOwnProperty(exp.category)) {
            categoryTotals[exp.category] += exp.amount;
        }
    });

    // Update UI
    totalSpentEl.textContent = "₹" + totalSpent;
    totalCashEl.textContent = "₹" + totalCash;
    totalOnlineEl.textContent = "₹" + totalOnline;

    for (let cat in categoryTotals) {
        categoryEls[cat].textContent = "₹" + categoryTotals[cat];
    }
}
