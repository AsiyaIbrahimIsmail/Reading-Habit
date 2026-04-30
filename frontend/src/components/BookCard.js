import React from 'react';

const BookCard = ({ book, onView, onRead, onEdit, onDelete }) => {
  const API_BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001';
  const coverUrl = book.coverImage ? `${API_BASE_URL}${book.coverImage}` : null;
  const progress = book.totalPages > 0
    ? Math.round((book.currentPage / book.totalPages) * 100)
    : 0;

  const statusBadge = {
    want_to_read: { class: 'badge-warning', label: 'Want to Read' },
    currently_reading: { class: 'badge-primary', label: 'Reading' },
    completed: { class: 'badge-success', label: 'Completed' },
    abandoned: { class: 'badge-danger', label: 'Abandoned' }
  };

  const status = statusBadge[book.status] || statusBadge.want_to_read;

  return (
    <div className="book-card">
      <div className={`book-cover ${coverUrl ? 'has-cover' : ''}`}>
        {coverUrl ? (
          <img src={coverUrl} alt={`${book.title} cover`} />
        ) : (
          <div className="book-cover-fallback">
            <span>{book.title?.charAt(0)?.toUpperCase() || 'B'}</span>
            <strong>{book.title}</strong>
            <small>{book.author}</small>
          </div>
        )}
      </div>
      <div className="book-content">
        <h3>{book.title}</h3>
        <p className="author">by {book.author}</p>
        <div className="book-badges">
          <span className={`badge ${status.class}`}>{status.label}</span>
          {book.rating && (
            <span className="badge badge-warning">
              {'★'.repeat(parseInt(book.rating))}{'☆'.repeat(5 - parseInt(book.rating))}
            </span>
          )}
        </div>
        <div className="book-progress">
          <div className="book-progress-info">
            <span>Progress</span>
            <span>{book.currentPage} / {book.totalPages} pages ({progress}%)</span>
          </div>
          <div className="progress-bar">
            <div
              className={`progress-fill ${progress === 100 ? 'success' : ''}`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        <div className="book-actions">
          <button className="btn btn-primary" onClick={() => onRead(book.id)}>Read Book</button>
          <button className="btn btn-outline" onClick={() => onView(book.id)}>View Details</button>
          <button className="btn btn-secondary" onClick={() => onEdit(book)}>Edit</button>
          <button className="btn btn-danger" onClick={() => onDelete(book.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
