import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/app/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/app/books', label: 'My Books', icon: '📚' },
    { path: '/app/notes', label: 'Notes & Quotes', icon: '📝' },
    { path: '/app/sessions', label: 'Reading Sessions', icon: '⏱️' },
    { path: '/app/reports', label: 'Reports', icon: '📈' },
    { path: '/app/profile', label: 'Profile', icon: '👤' },
    { path: '/', label: 'Main Site', icon: '⌂' }
  ];

  return (
    <div className="page-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>
            <span aria-hidden="true">📖</span>
            Reading Habit
          </h2>
        </div>
        <ul className="sidebar-nav">
          {navItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                <span>{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="sidebar-user" style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: 'auto' }}>
          <div style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '10px' }}>
            Welcome, {user?.username || 'Reader'}
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', background: 'rgba(255,255,255,0.2)', color: 'white' }}
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
