import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <Link to="/dashboard">BudgetFlow</Link>
      </div>

      <div className="navbar__actions">
        <div className="navbar__user">
          <span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          <span>{user?.name || 'User'}</span>
        </div>
        <button className="logout-btn" onClick={logout}>Logout</button>
      </div>
    </header>
  );
};

export default Navbar;
