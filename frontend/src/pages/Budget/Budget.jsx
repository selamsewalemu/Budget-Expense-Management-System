import { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/Common/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import './Budget.css';

const defaultForm = {
  category: 'Food',
  amount: '',
  period: 'monthly'
};

const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);

  const fetchBudgets = async () => {
    const response = await API.get('/budgets');
    setBudgets(response.data.data || []);
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.category || !form.amount) return;

    const payload = { ...form, amount: Number(form.amount) };

    try {
      if (editingId) {
        await API.put(`/budgets/${editingId}`, payload);
      } else {
        await API.post('/budgets', payload);
      }

      setForm(defaultForm);
      setEditingId(null);
      fetchBudgets();
    } catch (error) {
      console.error('Budget save error:', error);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      category: item.category,
      amount: item.amount,
      period: item.period || 'monthly'
    });
  };

  const handleDelete = async (id) => {
    await API.delete(`/budgets/${id}`);
    fetchBudgets();
  };

  return (
    <div className="page">
      <h1>Budget Planner</h1>

      <form className="record-form" onSubmit={handleSubmit}>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>Food</option>
          <option>Transport</option>
          <option>Housing</option>
          <option>Utilities</option>
          <option>Entertainment</option>
          <option>Health</option>
          <option>Other</option>
        </select>
        <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Budget amount" />
        <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
          <option value="yearly">Yearly</option>
        </select>
        <Button type="submit">{editingId ? 'Update Budget' : 'Add Budget'}</Button>
      </form>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Period</th>
              <th>Budget</th>
              <th>Spent</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {budgets.map((item) => (
              <tr key={item._id}>
                <td>{item.category}</td>
                <td>{item.period}</td>
                <td>{formatCurrency(item.amount)}</td>
                <td>{formatCurrency(item.spent)}</td>
                <td className="action-buttons">
                  <button className="link-btn" onClick={() => handleEdit(item)}>Edit</button>
                  <button className="link-btn danger" onClick={() => handleDelete(item._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Budget;
