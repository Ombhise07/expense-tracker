const express = require("express");
const router = express.Router();
const db = require("../db");

// CREATE
router.post("/", (req, res) => {
  const { title, amount, category, expense_date } = req.body;

  const sql =
    "INSERT INTO expenses (title, amount, category, expense_date) VALUES (?, ?, ?, ?)";

  db.query(sql, [title, amount, category, expense_date], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Expense added successfully" });
  });
});

// READ
router.get("/", (req, res) => {
  db.query("SELECT * FROM expenses ORDER BY expense_date DESC", (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// WEEKLY SUMMARY
router.get("/summary/weekly", (req, res) => {
  const sql = `
    SELECT 
      IFNULL(SUM(amount), 0) AS total
    FROM expenses
    WHERE YEAR(expense_date) = YEAR(CURDATE())
      AND WEEK(expense_date, 1) = WEEK(CURDATE(), 1)
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result[0]);
  });
});

// UPDATE expense
router.put("/:id", (req, res) => {
  const { title, amount, category, expense_date } = req.body;
  const { id } = req.params;

  const sql = `
    UPDATE expenses
    SET title = ?, amount = ?, category = ?, expense_date = ?
    WHERE id = ?
  `;

  db.query(sql, [title, amount, category, expense_date, id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense updated successfully" });
  });
});


// DELETE
router.delete("/:id", (req, res) => {
  db.query("DELETE FROM expenses WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Expense deleted" });
  });
});

module.exports = router;
