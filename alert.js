// ===============================
// ALERT SETTINGS JAVASCRIPT
// ===============================

// DOM ELEMENTS
const cashLimitInput = document.getElementById("cash-limit");
const cashPeriodSelect = document.getElementById("cash-period");

const onlineLimitInput = document.getElementById("online-limit");
const onlinePeriodSelect = document.getElementById("online-period");

const saveBtn = document.getElementById("save-alerts");


// ---------- LOAD EXISTING ALERTS ----------
function loadAlerts() {
    return JSON.parse(localStorage.getItem("paymentAlerts")) || {};
}

function saveAlerts(alerts) {
    localStorage.setItem("paymentAlerts", JSON.stringify(alerts));
}


// ---------- PREFILL FORM ----------
const existingAlerts = loadAlerts();

if (existingAlerts.cash) {
    cashLimitInput.value = existingAlerts.cash.limit;
    cashPeriodSelect.value = existingAlerts.cash.period;
}

if (existingAlerts.online) {
    onlineLimitInput.value = existingAlerts.online.limit;
    onlinePeriodSelect.value = existingAlerts.online.period;
}


// ---------- SAVE HANDLER ----------
saveBtn.addEventListener("click", () => {

    const alerts = {};

    const cashLimit = Number(cashLimitInput.value);
    const onlineLimit = Number(onlineLimitInput.value);

    // CASH ALERT (optional)
    if (!Number.isNaN(cashLimit) && cashLimit > 0) {
        alerts.cash = {
            limit: cashLimit,
            period: cashPeriodSelect.value
        };
    }

    // ONLINE ALERT (optional)
    if (!Number.isNaN(onlineLimit) && onlineLimit > 0) {
        alerts.online = {
            limit: onlineLimit,
            period: onlinePeriodSelect.value
        };
    }

    // If user saved nothing
    if (Object.keys(alerts).length === 0) {
        alert("No valid alert limits entered. Nothing was saved.");
        localStorage.removeItem("paymentAlerts");
        return;
    }

    saveAlerts(alerts);
    alert("Alert settings saved successfully");
});
