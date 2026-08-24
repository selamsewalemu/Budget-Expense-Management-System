import { useEffect, useState } from 'react';
import API from '../../api/axios';
import ExpenseChart from '../../components/Charts/ExpenseChart';
import IncomeChart from '../../components/Charts/IncomeChart';
import { formatCurrency } from '../../utils/formatCurrency';
import './Dashboard.css';

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netBalance: 0,
    totalBudget: 0,
    remainingBudget: 0
  });
  const [breakdown, setBreakdown] = useState([]);
  const [incomes, setIncomes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, breakdownRes, incomeRes] = await Promise.all([
          API.get('/reports/summary'),
          API.get('/reports/category-breakdown'),
          API.get('/incomes')
        ]);

        setSummary(summaryRes.data.data);
        setBreakdown(breakdownRes.data.data);
        setIncomes(incomeRes.data.data || []);
      } catch (error) {
        console.error('Dashboard data error:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="page dashboard-page">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card income">
          <span>Total Income</span>
          <strong>{formatCurrency(summary.totalIncome)}</strong>
        </div>
        <div className="stat-card expense">
          <span>Total Expenses</span>
          <strong>{formatCurrency(summary.totalExpenses)}</strong>
        </div>
        <div className="stat-card balance">
          <span>Net Balance</span>
          <strong>{formatCurrency(summary.netBalance)}</strong>
        </div>
        <div className="stat-card budget">
          <span>Remaining Budget</span>
          <strong>{formatCurrency(summary.remainingBudget)}</strong>
        </div>
      </div>

      <div className="charts-grid">
        <ExpenseChart data={breakdown} />
        <IncomeChart data={incomes.slice(0, 6)} />
      </div>
    </div>
  );
};

export default Dashboard;
