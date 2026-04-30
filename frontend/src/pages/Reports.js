import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useToast } from '../context/ToastContext';
import { bookService, sessionService } from '../services';
import Loading from '../components/Loading';

const Reports = () => {
  const { error: showError } = useToast();
  const [bookStats, setBookStats] = useState(null);
  const [sessionStats, setSessionStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [bookRes, sessionRes] = await Promise.all([
        bookService.getStats(),
        sessionService.getStats()
      ]);
      setBookStats(bookRes.data.data);
      setSessionStats(sessionRes.data.data);
    } catch (error) {
      showError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const statusData = [
    { name: 'Want to Read', value: bookStats?.wantToRead || 0, color: '#f39c12' },
    { name: 'Currently Reading', value: bookStats?.currentlyReading || 0, color: '#3498db' },
    { name: 'Completed', value: bookStats?.completedBooks || 0, color: '#27ae60' },
    { name: 'Abandoned', value: bookStats?.abandoned || 0, color: '#e74c3c' }
  ];

  const genreData = (bookStats?.genres || []).map(g => ({
    name: g.genre || 'Unspecified',
    count: parseInt(g.count)
  }));

  return (
    <div>
      <div className="header">
        <h1>📈 Reports & Analytics</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📚</div>
          <div className="stat-info">
            <h3>{bookStats?.totalBooks || 0}</h3>
            <p>Total Books</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>{bookStats?.completedBooks || 0}</h3>
            <p>Books Completed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📄</div>
          <div className="stat-info">
            <h3>{bookStats?.currentPagesRead?.toLocaleString() || 0}</h3>
            <p>Pages Read</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏱️</div>
          <div className="stat-info">
            <h3>{(sessionStats?.total?.totalTimeSpent || 0) > 60 ? `${Math.floor((sessionStats?.total?.totalTimeSpent || 0) / 60)}h ${(sessionStats?.total?.totalTimeSpent || 0) % 60}m` : `${sessionStats?.total?.totalTimeSpent || 0}m`}</h3>
            <p>Total Reading Time</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '25px' }}>
        <div className="chart-container">
          <div className="chart-title">📊 Books by Status</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <div className="chart-title">📚 Books by Genre</div>
          {genreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={genreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3498db" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: 'var(--text-secondary)' }}>
              No genre data available yet
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '25px' }}>
        <div className="card-header">
          <h3 className="card-title">📅 Monthly Summary</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--secondary-color)' }}>{sessionStats?.monthly?.sessionsThisMonth || 0}</div>
            <div style={{ color: 'var(--text-secondary)' }}>Sessions This Month</div>
          </div>
          <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success-color)' }}>{sessionStats?.monthly?.pagesThisMonth || 0}</div>
            <div style={{ color: 'var(--text-secondary)' }}>Pages Read This Month</div>
          </div>
          <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--warning-color)' }}>{sessionStats?.yearly?.sessionsThisYear || 0}</div>
            <div style={{ color: 'var(--text-secondary)' }}>Sessions This Year</div>
          </div>
          <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#9b59b6' }}>{sessionStats?.yearly?.pagesThisYear || 0}</div>
            <div style={{ color: 'var(--text-secondary)' }}>Pages Read This Year</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '25px' }}>
        <div className="card-header">
          <h3 className="card-title">📖 Average Reading Progress</h3>
        </div>
        <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--secondary-color)' }}>
            {bookStats?.totalBooks > 0 
              ? Math.round((bookStats?.completedBooks / bookStats?.totalBooks) * 100) 
              : 0}%
          </div>
          <div style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>
            of your books have been completed
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;