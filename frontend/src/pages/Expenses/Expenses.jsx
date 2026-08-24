import { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/Common/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import './Expenses.css';

const defaultForm = {
  title: '',
  amount: '',
  category: 'Food',
  date: new Date().toISOString().slice(0, 10),
  notes: ''
};

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);

  const fetchExpenses = async () => {
    const response = await API.get('/expenses');
    setExpenses(response.data.data || []);
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.amount) return;

    const payload = { ...form, amount: Number(form.amount) };

    try {
      if (editingId) {
        await API.put(`/expenses/${editingId}`, payload);
      } else {
        await API.post('/expenses', payload);
      }

      setForm(defaultForm);
      setEditingId(null);
      fetchExpenses();
    } catch (error) {
      console.error('Expense save error:', error);
    }
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: new Date(expense.date).toISOString().slice(0, 10),
      notes: expense.notes || ''
    });
  };

  const handleDelete = async (id) => {
    await API.delete(`/expenses/${id}`);
    fetchExpenses();
  };

  return (
    <div className="page">
      <h1>Expenses</h1>

      <form className="record-form" onSubmit={handleSubmit}>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Expense title" />
        <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Amount" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>Food</option>
          <option>Transport</option>
          <option>Housing</option>
          <option>Utilities</option>
          <option>Entertainment</option>
          <option>Health</option>
          <option>Other</option>
        </select>
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" />
        <Button type="submit">{editingId ? 'Update Expense' : 'Add Expense'}</Button>
      </form>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense._id}>
                <td>{expense.title}</td>
                <td>{expense.category}</td>
                <td>{new Date(expense.date).toLocaleDateString()}</td>
                <td>{formatCurrency(expense.amount)}</td>
                <td className="action-buttons">
                  <button className="link-btn" onClick={() => handleEdit(expense)}>Edit</button>
                  <button className="link-btn danger" onClick={() => handleDelete(expense._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Expenses;
