const Expense = require('../models/Expense');
const { sendSuccess, sendError } = require('../utils/response');

const getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });
    return sendSuccess(res, 200, 'Expenses fetched successfully', expenses);
  } catch (error) {
    next(error);
  }
};

const addExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;

    if (!title || !amount || !category) {
      return sendError(res, 400, 'Title, amount, and category are required');
    }

    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      date: date || new Date(),
      notes: notes || ''
    });

    return sendSuccess(res, 201, 'Expense added successfully', expense);
  } catch (error) {
    next(error);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found');
    }

    const updatedExpense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return sendSuccess(res, 200, 'Expense updated successfully', updatedExpense);
  } catch (error) {
    next(error);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found');
    }

    await expense.remove();
    return sendSuccess(res, 200, 'Expense deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getExpenses, addExpense, updateExpense, deleteExpense };
