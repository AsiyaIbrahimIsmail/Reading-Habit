import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="auth-container" style={{ background: 'var(--light-bg)' }}>
      <div className="empty-state" style={{ padding: '100px 20px' }}>
        <div style={{ fontSize: '8rem', marginBottom: '20px' }}>🔍</div>
        <h1 style={{ fontSize: '3rem', marginBottom: '10px' }}>404</h1>
        <h3>Page Not Found</h3>
        <p style={{ marginBottom: '30px' }}>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
      </div>
    </div>
  );
};

export default NotFound;