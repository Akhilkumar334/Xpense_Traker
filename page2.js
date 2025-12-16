// ===============================
// PAGE 2 (DASHBOARD) JAVASCRIPT
// ===============================


// ---------- DOM ELEMENTS ----------
const expenseList = document.querySelector(".expense-list");
const addBtn = document.querySelector(".add-btn");
const addForm = document.querySelector(".add-form");
const closeFormBtn = document.querySelector(".close-form");
const overlay = document.querySelector(".overlay");

const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const descInput = document.getElementById("desc");
const saveBtn = document.querySelector(".save-expense");
const monthFilter = document.getElementById("month-filter");
const CURRENT_MONTH = new Date().getMonth(); // 0–11



// ---------- STORAGE ----------
function loadExpenses() {
    return JSON.parse(localStorage.getItem("expenses")) || [];
}

function saveExpenses(data) {
    localStorage.setItem("expenses", JSON.stringify(data));
}


// ---------- PAYMENT ALERTS LOADER ----------
function loadPaymentAlerts() {
    return JSON.parse(localStorage.getItem("paymentAlerts"));
}


function checkPaymentAlerts(paymentType) {
    const alerts = loadPaymentAlerts();
    if (!alerts) return;

    const alertConfig = alerts[paymentType];
    if (!alertConfig || alertConfig.limit <= 0) return;

    const now = new Date();
    let total = 0;

    expenses.forEach(exp => {
        if (exp.payment !== paymentType) return;

        if (alertConfig.period === "daily") {
            const today = now.toLocaleDateString();
            if (exp.date === today) {
                total += exp.amount;
            }
        }

        if (alertConfig.period === "monthly") {
            if (
                exp.month === now.getMonth() &&
                exp.year === now.getFullYear()
            ) {
                total += exp.amount;
            }
        }
    });

    if (total > alertConfig.limit) {
    alert(
        `Alert: Your ${paymentType} spending has exceeded the ${alertConfig.period} limit of ₹${alertConfig.limit}`
    );
    return true;
}

return false;

}




// ---------- STATE ----------
let expenses = loadExpenses();
let editIndex = null;
let selectedMonth = "all";


// ---------- DATA MIGRATION (OLD ENTRIES) ----------
expenses = expenses.map(exp => {
    if (exp.month === undefined || exp.year === undefined) {
        const d = new Date(exp.date);
        exp.month = d.getMonth();       // 0–11
        exp.year = d.getFullYear();
    }
    return exp;
});
saveExpenses(expenses);


// ---------- UI CONTROLS ----------
function openForm() {
    addForm.classList.add("show");
    overlay.classList.add("show");
}

function closeForm() {
    addForm.classList.remove("show");
    overlay.classList.remove("show");
    clearForm();
}

function clearForm() {
    amountInput.value = "";
    categoryInput.value = "";
    descInput.value = "";
    document.querySelectorAll("input[name='pay']").forEach(r => r.checked = false);
    editIndex = null;
}


// ---------- MONTH FILTER ----------
monthFilter.addEventListener("change", () => {
    selectedMonth = monthFilter.value;
    renderExpenses();
});
// Default to current month on first load
monthFilter.value = CURRENT_MONTH.toString();
selectedMonth = monthFilter.value;



// ---------- RENDER ----------
function renderExpenses() {
    expenseList.innerHTML = "";

    let filteredExpenses = expenses;

    if (selectedMonth !== "all") {
        filteredExpenses = expenses.filter(
            exp => exp.month === Number(selectedMonth)
        );
    }

    if (filteredExpenses.length === 0) {
        expenseList.innerHTML = "<p>No expenses for this month.</p>";
        return;
    }

    filteredExpenses.forEach(exp => {
        const index = expenses.indexOf(exp);

        const item = document.createElement("div");
        item.classList.add("expense-item");
        if (exp.isDanger) {
       item.classList.add("danger-expense");
     } 


        item.innerHTML = `
            <div class="expense-amount">₹${exp.amount}</div>
            <div class="expense-category">${exp.category} (${exp.payment})</div>
            <div class="expense-date">${exp.date}</div>

            <div class="actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;

        item.addEventListener("click", () => openEditForm(index));

        item.querySelector(".edit-btn").addEventListener("click", e => {
            e.stopPropagation();
            openEditForm(index);
        });

        item.querySelector(".delete-btn").addEventListener("click", e => {
            e.stopPropagation();
            deleteExpense(index);
        });

        expenseList.appendChild(item);
    });
}


// ---------- EDIT ----------
function openEditForm(index) {
    const exp = expenses[index];

    amountInput.value = exp.amount;
    categoryInput.value = exp.category;
    descInput.value = exp.desc || "";
    document.querySelector(`input[name='pay'][value='${exp.payment}']`).checked = true;

    editIndex = index;
    openForm();
}


// ---------- SAVE ----------
function saveExpense() {
    const amount = amountInput.value;
    const category = categoryInput.value;
    const paymentEl = document.querySelector("input[name='pay']:checked");
    const desc = descInput.value;

    const numericAmount = Number(amount);

    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        alert("Amount must be a positive number");
        return;
    }

    if (!category || !paymentEl) {
        alert("Please select category and payment type");
        return;
    }

    const now = new Date();

   const expenseData = {
    amount: numericAmount,
    category,
    payment: paymentEl.value,
    desc,
    date: editIndex === null
        ? now.toLocaleDateString()
        : expenses[editIndex].date,
    month: editIndex === null
        ? now.getMonth()
        : expenses[editIndex].month,
    year: editIndex === null
        ? now.getFullYear()
        : expenses[editIndex].year,
    isDanger: editIndex === null
        ? false
        : expenses[editIndex].isDanger || false
};


    if (editIndex === null) {
        expenses.push(expenseData);
    } else {
        expenses[editIndex] = expenseData;
    }

    const isDanger = checkPaymentAlerts(expenseData.payment);
expenseData.isDanger = isDanger === true;

saveExpenses(expenses);
renderExpenses();
closeForm();

}


// ---------- DELETE ----------
function deleteExpense(index) {
    if (!confirm("Delete this expense?")) return;

    expenses.splice(index, 1);
    saveExpenses(expenses);
    renderExpenses();
}


// ---------- EVENTS ----------
addBtn.addEventListener("click", openForm);
closeFormBtn.addEventListener("click", closeForm);
overlay.addEventListener("click", closeForm);
saveBtn.addEventListener("click", saveExpense);


// ---------- INIT ----------
renderExpenses();
