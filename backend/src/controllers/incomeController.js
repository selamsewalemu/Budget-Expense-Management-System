const Income = require('../models/Income');
const { sendSuccess, sendError } = require('../utils/response');

const getIncomes = async (req, res, next) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });
    return sendSuccess(res, 200, 'Incomes fetched successfully', incomes);
  } catch (error) {
    next(error);
  }
};

const addIncome = async (req, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;

    if (!title || !amount || !category) {
      return sendError(res, 400, 'Title, amount, and category are required');
    }

    const income = await Income.create({
      user: req.user._id,
      title,
      amount,
      category,
      date: date || new Date(),
      notes: notes || ''
    });

    return sendSuccess(res, 201, 'Income added successfully', income);
  } catch (error) {
    next(error);
  }
};

const updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
    if (!income) {
      return sendError(res, 404, 'Income not found');
    }

    const updatedIncome = await Income.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return sendSuccess(res, 200, 'Income updated successfully', updatedIncome);
  } catch (error) {
    next(error);
  }
};

const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
    if (!income) {
      return sendError(res, 404, 'Income not found');
    }

    await income.remove();
    return sendSuccess(res, 200, 'Income deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getIncomes, addIncome, updateIncome, deleteIncome };
