import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Expenses', path: '/expenses' },
  { label: 'Income', path: '/income' },
  { label: 'Budget', path: '/budget' },
  { label: 'Reports', path: '/reports' }
];

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar__header">
        <h2>Finance</h2>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
