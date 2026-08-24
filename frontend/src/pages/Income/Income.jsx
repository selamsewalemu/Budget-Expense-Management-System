import { useEffect, useState } from 'react';
import API from '../../api/axios';
import Button from '../../components/Common/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import './Income.css';

const defaultForm = {
  title: '',
  amount: '',
  category: 'Salary',
  date: new Date().toISOString().slice(0, 10),
  notes: ''
};

const Income = () => {
  const [income, setIncome] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);

  const fetchIncome = async () => {
    const response = await API.get('/incomes');
    setIncome(response.data.data || []);
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.amount) return;

    const payload = { ...form, amount: Number(form.amount) };

    try {
      if (editingId) {
        await API.put(`/incomes/${editingId}`, payload);
      } else {
        await API.post('/incomes', payload);
      }

      setForm(defaultForm);
      setEditingId(null);
      fetchIncome();
    } catch (error) {
      console.error('Income save error:', error);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      amount: item.amount,
      category: item.category,
      date: new Date(item.date).toISOString().slice(0, 10),
      notes: item.notes || ''
    });
  };

  const handleDelete = async (id) => {
    await API.delete(`/incomes/${id}`);
    fetchIncome();
  };

  return (
    <div className="page">
      <h1>Income</h1>

      <form className="record-form" onSubmit={handleSubmit}>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Income title" />
        <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Amount" />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>Salary</option>
          <option>Freelance</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Gift</option>
          <option>Other</option>
        </select>
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes" />
        <Button type="submit">{editingId ? 'Update Income' : 'Add Income'}</Button>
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
            {income.map((item) => (
              <tr key={item._id}>
                <td>{item.title}</td>
                <td>{item.category}</td>
                <td>{new Date(item.date).toLocaleDateString()}</td>
                <td>{formatCurrency(item.amount)}</td>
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

export default Income;
