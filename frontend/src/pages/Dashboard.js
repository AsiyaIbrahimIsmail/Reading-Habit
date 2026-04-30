import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { bookService } from '../services';
import Loading from '../components/Loading';

const Dashboard = () => {
  const { user } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentBooks, setRecentBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, booksRes] = await Promise.all([
        bookService.getStats(),
        bookService.getAll({ sortBy: 'recent' })
      ]);
      setStats(statsRes.data.data);
      setRecentBooks(booksRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const statCards = [
    { icon: '📚', label: 'Total Books', value: stats?.totalBooks || 0, color: 'blue' },
    { icon: '📖', label: 'Currently Reading', value: stats?.currentlyReading || 0, color: 'orange' },
    { icon: '✅', label: 'Completed', value: stats?.completedBooks || 0, color: 'green' },
    { icon: '📄', label: 'Pages Read', value: stats?.currentPagesRead || 0, color: 'purple' }
  ];

  return (
    <div>
      <div className="header">
        <div>
          <h1>Welcome back, {user?.username || 'Reader'}! 📚</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>
            Track your reading journey and achieve your goals
          </p>
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.value.toLocaleString()}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📖 Currently Reading</h3>
            <button className="btn btn-outline" onClick={() => navigate('/books')}>
              View All
            </button>
          </div>
          {recentBooks.length === 0 ? (
            <div className="empty-state">
              <p>No books yet. Start by adding your first book!</p>
              <button className="btn btn-primary" onClick={() => navigate('/books')}>
                Add Book
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {recentBooks.map((book) => (
                <div 
                  key={book.id} 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '15px',
                    padding: '15px',
                    background: 'var(--light-bg)',
                    borderRadius: 'var(--border-radius)',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                  onClick={() => navigate(`/books/${book.id}`)}
                  onMouseOver={(e) => e.currentTarget.style.background = 'var(--dark-bg)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'var(--light-bg)'}
                >
                  <div style={{ fontSize: '2rem' }}>📖</div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ marginBottom: '5px' }}>{book.title}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      by {book.author}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '100px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--secondary-color)' }}>
                      {book.progressPercentage}%
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {book.currentPage}/{book.totalPages} pages
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📊 Quick Stats</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
              <span>Want to Read</span>
              <span style={{ fontWeight: '600' }}>{stats?.wantToRead || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
              <span>Abandoned</span>
              <span style={{ fontWeight: '600' }}>{stats?.abandoned || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
              <span>Total Pages (All Books)</span>
              <span style={{ fontWeight: '600' }}>{stats?.totalPages?.toLocaleString() || 0}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
              <span>Average Rating</span>
              <span style={{ fontWeight: '600' }}>
                {stats?.avgRating ? `${stats.avgRating.toFixed(1)} ⭐` : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;