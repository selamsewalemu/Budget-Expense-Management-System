import { useEffect, useState } from 'react';
import API from '../../api/axios';
import { formatCurrency } from '../../utils/formatCurrency';
import './Reports.css';

const Reports = () => {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    totalBudget: 0,
    remainingBudget: 0
  });
  const [breakdown, setBreakdown] = useState([]);

  const handleExport = async (type) => {
    try {
      const response = await API.get(`/reports/export/${type}`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `budget-report.${type}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Export ${type} failed:`, error);
    }
  };

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [summaryRes, breakdownRes] = await Promise.all([
          API.get('/reports/summary'),
          API.get('/reports/category-breakdown')
        ]);

        setSummary(summaryRes.data.data);
        setBreakdown(breakdownRes.data.data || []);
      } catch (error) {
        console.error('Reports fetch error:', error);
      }
    };

    fetchReports();
  }, []);

  return (
    <div className="page">
      <h1>Reports</h1>

      <div className="report-actions">
        <button className="btn btn-primary" onClick={() => handleExport('excel')}>Export Excel</button>
        <button className="btn btn-primary" onClick={() => handleExport('pdf')}>Export PDF</button>
      </div>

      <div className="report-grid">
        <div className="report-card">
          <h3>Income</h3>
          <p>{formatCurrency(summary.totalIncome)}</p>
        </div>
        <div className="report-card">
          <h3>Expenses</h3>
          <p>{formatCurrency(summary.totalExpenses)}</p>
        </div>
        <div className="report-card">
          <h3>Net Balance</h3>
          <p>{formatCurrency(summary.netBalance)}</p>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {breakdown.map((item) => (
              <tr key={item._id}>
                <td>{item._id}</td>
                <td>{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
