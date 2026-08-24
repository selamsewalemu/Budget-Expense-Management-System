const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { sendSuccess, sendError } = require('../utils/response');

const getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user._id }).sort({ createdAt: -1 });

    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await Expense.aggregate([
          {
            $match: {
              user: budget.user,
              category: budget.category
            }
          },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);

        return {
          ...budget.toObject(),
          spent: spent[0]?.total || 0
        };
      })
    );

    return sendSuccess(res, 200, 'Budgets fetched successfully', budgetsWithSpent);
  } catch (error) {
    next(error);
  }
};

const addBudget = async (req, res, next) => {
  try {
    const { category, amount, period } = req.body;

    if (!category || !amount) {
      return sendError(res, 400, 'Category and amount are required');
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      amount,
      period: period || 'monthly'
    });

    return sendSuccess(res, 201, 'Budget created successfully', budget);
  } catch (error) {
    next(error);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return sendError(res, 404, 'Budget not found');
    }

    const updatedBudget = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return sendSuccess(res, 200, 'Budget updated successfully', updatedBudget);
  } catch (error) {
    next(error);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
    if (!budget) {
      return sendError(res, 404, 'Budget not found');
    }

    await budget.remove();
    return sendSuccess(res, 200, 'Budget deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgets, addBudget, updateBudget, deleteBudget };
