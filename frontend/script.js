const API = "http://localhost:5000/api/expenses";
let editingId = null;
let weeklyChart = null;
let expensesData = [];
let weeklyTrendChart = null;

// ADD or UPDATE
function addExpense() {
  const data = {
    title: title.value,
    amount: amount.value,
    category: category.value,
    expense_date: date.value
  };

  // UPDATE MODE
  if (editingId) {
  console.log("Sending UPDATE for ID:", editingId, data);

  fetch(`${API}/${editingId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(() => {
    resetForm();
    loadExpenses();
    loadWeeklySummary();
  });
}

  // ADD MODE
  else {
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    }).then(() => {
      resetForm();
      loadExpenses();
      loadWeeklySummary();
    });
  }
}

// FUNCTION FOR WEEKLY SUMMARY
function loadWeeklySummary() {
  fetch(`${API}/summary/weekly`)
    .then(res => res.json())
    .then(data => {
      weeklyTotal.innerText = `₹${data.total}`;
    })
    .catch(err => {
      console.error("Weekly summary error:", err);
    });
}

//HELPER FUNCTION FOR NAME OF DAY 
function getDayName(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short"
  });
}

// CHARTS
function renderWeeklyChart(expenses) {
  const canvas = document.getElementById("weeklyChart");
  if (!canvas || !expenses || expenses.length === 0) return;

  const categoryTotals = {};

  expenses.forEach(e => {
    const category = e.category || "Other";
    const amount = Number(e.amount) || 0;

    categoryTotals[category] =
      (categoryTotals[category] || 0) + amount;
  });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (weeklyChart) {
    weeklyChart.destroy();
  }

  weeklyChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Expenses by Category",
        data: values,
        backgroundColor: "#8fb9a8"
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

function renderWeeklyTrendChart(expenses) {
  const canvas = document.getElementById("weeklyTrendChart");
  if (!canvas || !expenses || expenses.length === 0) return;

  // Days in order
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayTotals = {
    Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0
  };

  // Only current week
  expenses.forEach(e => {
    const date = new Date(e.expense_date);
    const today = new Date();

    const isSameWeek =
      date.getFullYear() === today.getFullYear() &&
      Math.ceil(date.getDate() / 7) === Math.ceil(today.getDate() / 7);

    if (isSameWeek) {
      const day = getDayName(e.expense_date);
      dayTotals[day] += Number(e.amount) || 0;
    }
  });

  const values = days.map(d => dayTotals[d]);

  if (weeklyTrendChart) {
    weeklyTrendChart.destroy();
  }

  weeklyTrendChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: days,
      datasets: [{
        label: "Daily Spending (₹)",
        data: values,
        borderColor: "#5f7d75",
        backgroundColor: "rgba(95,125,117,0.2)",
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

// LOAD EXPENSES
function loadExpenses() {
  fetch(API)
    .then(res => res.json())
    .then(data => {
      expensesData = data;
      list.innerHTML = "";

      data.forEach(e => {
        list.innerHTML += `
          <li>
            ${e.title} - ₹${e.amount} (${e.category})
            <button onclick="editExpense(${e.id})">Edit</button>
            <button onclick="deleteExpense(${e.id})">❌</button>
          </li>
        `;
      });

      renderWeeklyChart(data);
      renderWeeklyTrendChart(data);
    });
}

// EDIT
function editExpense(id) {
  const expense = expensesData.find(e => e.id === id);

  title.value = expense.title;
  amount.value = expense.amount;
  category.value = expense.category;

  // FIX DATE FORMAT
  date.value = expense.expense_date.split("T")[0];

  editingId = id;
  submitBtn.innerText = "Update Expense";

  loadWeeklySummary();

  console.log("Editing ID:", editingId);
}

// DELETE
function deleteExpense(id) {
  fetch(`${API}/${id}`, { method: "DELETE" })
    .then(() => loadExpenses())
    .then(() => loadWeeklySummary());
}

// RESET FORM
function resetForm() {
  title.value = "";
  amount.value = "";
  category.value = "";
  date.value = "";
  editingId = null;
  submitBtn.innerText = "Add Expense";
}

loadExpenses();
loadWeeklySummary();