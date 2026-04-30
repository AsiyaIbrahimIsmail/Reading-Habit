import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { sessionService, bookService } from '../services';
import Modal from '../components/Modal';
import Loading from '../components/Loading';

const Sessions = () => {
  const { success, error: showError } = useToast();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [bookFilter, setBookFilter] = useState('');
  const [formData, setFormData] = useState({ bookId: '', startPage: '', endPage: '', timeSpent: '', date: '', notes: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, [bookFilter]);

  const fetchData = async () => {
    try {
      const params = {};
      if (bookFilter) params.bookId = bookFilter;
      const [sessionsRes, booksRes] = await Promise.all([
        sessionService.getAll(params),
        bookService.getAll()
      ]);
      setSessions(sessionsRes.data.data);
      setBooks(booksRes.data.data);
    } catch (error) {
      console.error('Failed to load sessions:', error);
      showError('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ bookId: '', startPage: '', endPage: '', timeSpent: '', date: '', notes: '' });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.bookId) newErrors.bookId = 'Book is required';
    if (!formData.startPage) newErrors.startPage = 'Required';
    if (!formData.endPage) newErrors.endPage = 'Required';
    if (!formData.timeSpent) newErrors.timeSpent = 'Required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await sessionService.create({
        bookId: parseInt(formData.bookId),
        startPage: parseInt(formData.startPage),
        endPage: parseInt(formData.endPage),
        timeSpent: parseInt(formData.timeSpent),
        date: formData.date || new Date().toISOString(),
        notes: formData.notes
      });
      success('Session recorded!');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      showError('Failed to record session: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    try {
      await sessionService.delete(id);
      success('Session deleted');
      fetchData();
    } catch (error) {
      showError('Failed to delete session');
    }
  };

  const formatTime = (minutes) => {
    if (!minutes) return '0m';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) return <Loading />;

  const totalPagesRead = sessions.reduce((sum, s) => sum + (s.endPage - s.startPage), 0);
  const totalTime = sessions.reduce((sum, s) => sum + s.timeSpent, 0);

  return (
    <div>
      <div className="header">
        <h1>⏱️ Reading Sessions</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
          + Log Session
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: '25px' }}>
        <div className="stat-card">
          <div className="stat-icon blue">📚</div>
          <div className="stat-info">
            <h3>{sessions.length}</h3>
            <p>Total Sessions</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📖</div>
          <div className="stat-info">
            <h3>{totalPagesRead}</h3>
            <p>Total Pages Read</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏱️</div>
          <div className="stat-info">
            <h3>{formatTime(totalTime)}</h3>
            <p>Total Time Spent</p>
          </div>
        </div>
      </div>

      <div className="filters">
        <div className="filter-group">
          <label>Book:</label>
          <select value={bookFilter} onChange={(e) => setBookFilter(e.target.value)}>
            <option value="">All Books</option>
            {books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
          </select>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">⏱️</div>
          <h3>No sessions recorded</h3>
          <p>Start logging your reading sessions!</p>
        </div>
      ) : (
        <div className="sessions-list">
          {sessions.map(session => (
            <div key={session.id} className="session-card">
              <div className="session-header">
                <div>
                  <div className="session-book">{session.book?.title || 'Unknown Book'}</div>
                  <div className="session-date">{new Date(session.date).toLocaleDateString()}</div>
                </div>
                <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => handleDelete(session.id)}>Delete</button>
              </div>
              <div className="session-stats">
                <div className="session-stat">
                  <div className="session-stat-value">{session.startPage}</div>
                  <div className="session-stat-label">Start Page</div>
                </div>
                <div className="session-stat">
                  <div className="session-stat-value">{session.endPage}</div>
                  <div className="session-stat-label">End Page</div>
                </div>
                <div className="session-stat">
                  <div className="session-stat-value">{session.endPage - session.startPage}</div>
                  <div className="session-stat-label">Pages Read</div>
                </div>
                <div className="session-stat">
                  <div className="session-stat-value">{session.timeSpent}m</div>
                  <div className="session-stat-label">Time Spent</div>
                </div>
              </div>
              {session.notes && <p style={{ marginTop: '15px', color: 'var(--text-secondary)' }}>{session.notes}</p>}
              <div style={{ marginTop: '15px' }}>
                <button className="btn btn-outline" onClick={() => navigate(`/books/${session.bookId || session.book?.id}`)} style={{ padding: '5px 15px', fontSize: '0.85rem' }}>
                  View Book
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title="Log Reading Session">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Book *</label>
            <select className={`form-control ${errors.bookId ? 'error' : ''}`} value={formData.bookId} onChange={(e) => setFormData({ ...formData, bookId: e.target.value })}>
              <option value="">Select a book</option>
              {books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
            </select>
            {errors.bookId && <span className="error-message">{errors.bookId}</span>}
          </div>
          <div className="input-group">
            <div className="form-group">
              <label>Start Page *</label>
              <input type="number" className={`form-control ${errors.startPage ? 'error' : ''}`} value={formData.startPage} onChange={(e) => setFormData({ ...formData, startPage: e.target.value })} min="0" />
              {errors.startPage && <span className="error-message">{errors.startPage}</span>}
            </div>
            <div className="form-group">
              <label>End Page *</label>
              <input type="number" className={`form-control ${errors.endPage ? 'error' : ''}`} value={formData.endPage} onChange={(e) => setFormData({ ...formData, endPage: e.target.value })} min="0" />
              {errors.endPage && <span className="error-message">{errors.endPage}</span>}
            </div>
          </div>
          <div className="form-group">
            <label>Time Spent (minutes) *</label>
            <input type="number" className={`form-control ${errors.timeSpent ? 'error' : ''}`} value={formData.timeSpent} onChange={(e) => setFormData({ ...formData, timeSpent: e.target.value })} min="0" placeholder="Time in minutes" />
            {errors.timeSpent && <span className="error-message">{errors.timeSpent}</span>}
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" className="form-control" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea className="form-control" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Session notes..." rows="3" />
          </div>
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">Record Session</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Sessions;