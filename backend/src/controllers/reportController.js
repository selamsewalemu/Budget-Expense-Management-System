const ExcelJS = require('exceljs');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const { sendSuccess } = require('../utils/response');

const getDashboardSummary = async (req, res, next) => {
  try {
    const [totalExpenses, totalIncome, budgets] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Budget.find({ user: req.user._id })
    ]);

    const expenseTotal = totalExpenses[0]?.total || 0;
    const incomeTotal = totalIncome[0]?.total || 0;
    const budgetTotal = budgets.reduce((sum, budget) => sum + budget.amount, 0);

    const summary = {
      totalIncome: incomeTotal,
      totalExpenses: expenseTotal,
      netBalance: incomeTotal - expenseTotal,
      totalBudget: budgetTotal,
      remainingBudget: budgetTotal - expenseTotal
    };

    return sendSuccess(res, 200, 'Dashboard summary fetched successfully', summary);
  } catch (error) {
    next(error);
  }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const expenses = await Expense.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    return sendSuccess(res, 200, 'Expense category breakdown fetched successfully', expenses);
  } catch (error) {
    next(error);
  }
};

const exportReportExcel = async (req, res, next) => {
  try {
    const [summary, breakdown, expenses, incomes] = await Promise.all([
      getDashboardSummaryData(req.user._id),
      Expense.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      Expense.find({ user: req.user._id }).sort({ date: -1 }).lean(),
      Income.find({ user: req.user._id }).sort({ date: -1 }).lean()
    ]);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Budget Report');

    sheet.addRows([
      ['Budget Report'],
      [],
      ['Metric', 'Value'],
      ['Total Income', summary.totalIncome],
      ['Total Expenses', summary.totalExpenses],
      ['Net Balance', summary.netBalance],
      ['Total Budget', summary.totalBudget],
      ['Remaining Budget', summary.remainingBudget],
      [],
      ['Category', 'Total Spent'],
      ...breakdown.map((item) => [item._id, item.total])
    ]);

    sheet.addRow([]);
    sheet.addRow(['Expense Title', 'Category', 'Amount', 'Date', 'Notes']);
    expenses.forEach((expense) => {
      sheet.addRow([
        expense.title,
        expense.category,
        expense.amount,
        new Date(expense.date).toLocaleDateString(),
        expense.notes || ''
      ]);
    });

    sheet.addRow([]);
    sheet.addRow(['Income Title', 'Category', 'Amount', 'Date', 'Notes']);
    incomes.forEach((income) => {
      sheet.addRow([
        income.title,
        income.category,
        income.amount,
        new Date(income.date).toLocaleDateString(),
        income.notes || ''
      ]);
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=budget-report.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
};

const exportReportPdf = async (req, res, next) => {
  try {
    const [summary, breakdown] = await Promise.all([
      getDashboardSummaryData(req.user._id),
      Expense.aggregate([
        { $match: { user: req.user._id } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ])
    ]);

    const doc = new jsPDF();
    doc.text('Budget Report', 14, 16);
    doc.text(`Total Income: ${summary.totalIncome}`, 14, 28);
    doc.text(`Total Expenses: ${summary.totalExpenses}`, 14, 36);
    doc.text(`Net Balance: ${summary.netBalance}`, 14, 44);
    doc.text(`Total Budget: ${summary.totalBudget}`, 14, 52);
    doc.text(`Remaining Budget: ${summary.remainingBudget}`, 14, 60);

    doc.autoTable({
      head: [['Category', 'Total Spent']],
      body: breakdown.map((item) => [item._id, `$${item.total}`]),
      startY: 70
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=budget-report.pdf');
    res.send(Buffer.from(doc.output('arraybuffer')));
  } catch (error) {
    next(error);
  }
};

const getDashboardSummaryData = async (userId) => {
  const [totalExpenses, totalIncome, budgets] = await Promise.all([
    Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Income.aggregate([
      { $match: { user: userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]),
    Budget.find({ user: userId })
  ]);

  const expenseTotal = totalExpenses[0]?.total || 0;
  const incomeTotal = totalIncome[0]?.total || 0;
  const budgetTotal = budgets.reduce((sum, budget) => sum + budget.amount, 0);

  return {
    totalIncome: incomeTotal,
    totalExpenses: expenseTotal,
    netBalance: incomeTotal - expenseTotal,
    totalBudget: budgetTotal,
    remainingBudget: budgetTotal - expenseTotal
  };
};

module.exports = { getDashboardSummary, getCategoryBreakdown, exportReportExcel, exportReportPdf };
