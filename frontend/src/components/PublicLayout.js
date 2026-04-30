import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const PublicLayout = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAuthPage = ['/login', '/register', '/forgot-password'].includes(location.pathname);

  if (isAuthPage) {
    return <Outlet />;
  }

  return (
    <div className="public-layout">
      <nav className="public-nav">
        <div className="nav-container">
          <Link to="/" className="nav-brand">
            <span className="brand-icon" aria-hidden="true">📖</span>
            <span className="brand-text">Reading Habit</span>
          </Link>
          <div className="nav-links">
            <Link to="/" className={`nav-link ${isHome ? 'active' : ''}`}>Home</Link>
            <Link to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}>About</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-outline btn-sm">Get Started</Link>
          </div>
        </div>
      </nav>
      <main className="public-main">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
