import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { noteService, bookService } from '../services';
import Modal from '../components/Modal';
import Loading from '../components/Loading';

const Notes = () => {
  const { success, error: showError } = useToast();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [bookFilter, setBookFilter] = useState('');
  const [formData, setFormData] = useState({ bookId: '', title: '', content: '', pageNumber: '', noteType: 'note' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, [typeFilter, bookFilter]);

  const fetchData = async () => {
    try {
      const params = {};
      if (typeFilter) params.noteType = typeFilter;
      if (bookFilter) params.bookId = bookFilter;
      const [notesRes, booksRes] = await Promise.all([
        noteService.getAll(params),
        bookService.getAll()
      ]);
      setNotes(notesRes.data.data);
      setBooks(booksRes.data.data);
    } catch (error) {
      console.error('Failed to load notes:', error);
      showError('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ bookId: '', title: '', content: '', pageNumber: '', noteType: 'note' });
    setErrors({});
    setEditingNote(null);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setFormData({
      bookId: note.bookId || note.book?.id,
      title: note.title,
      content: note.content,
      pageNumber: note.pageNumber?.toString() || '',
      noteType: note.noteType || 'note'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.bookId) newErrors.bookId = 'Book is required';
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const data = {
        bookId: parseInt(formData.bookId),
        title: formData.title,
        content: formData.content,
        pageNumber: formData.pageNumber ? parseInt(formData.pageNumber) : null,
        noteType: formData.noteType
      };

      if (editingNote) {
        await noteService.update(editingNote.id, data);
        success('Note updated');
      } else {
        await noteService.create(data);
        success('Note added');
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      showError('Operation failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await noteService.delete(id);
      success('Note deleted');
      fetchData();
    } catch (error) {
      showError('Failed to delete note');
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="header">
        <h1>📝 Notes & Quotes</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
          + Add Note
        </button>
      </div>

      <div className="filters">
        <div className="filter-group">
          <label>Book:</label>
          <select value={bookFilter} onChange={(e) => setBookFilter(e.target.value)}>
            <option value="">All Books</option>
            {books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Type:</label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            <option value="note">Note</option>
            <option value="quote">Quote</option>
            <option value="summary">Summary</option>
            <option value="idea">Idea</option>
          </select>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>No notes yet</h3>
          <p>Start capturing your thoughts, quotes, and ideas!</p>
        </div>
      ) : (
        <div className="notes-list">
          {notes.map(note => (
            <div key={note.id} className={`note-card ${note.noteType}`}>
              <div className="note-header">
                <div>
                  <div className="note-title">{note.title}</div>
                  <div className="note-meta">
                    <span className={`badge badge-${note.noteType === 'quote' ? 'warning' : note.noteType === 'summary' ? 'success' : 'primary'}`}>
                      {note.noteType}
                    </span>
                    <span 
                      style={{ cursor: 'pointer', color: 'var(--secondary-color)' }}
                      onClick={() => navigate(`/books/${note.bookId || note.book?.id}`)}
                    >
                      {note.book?.title || 'Unknown Book'}
                    </span>
                    {note.pageNumber && <span>Page {note.pageNumber}</span>}
                    <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-secondary" style={{ padding: '5px 10px' }} onClick={() => openEditModal(note)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => handleDelete(note.id)}>Delete</button>
                </div>
              </div>
              <div className="note-content">{note.content}</div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title={editingNote ? 'Edit Note' : 'Add Note'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Book *</label>
            <select className={`form-control ${errors.bookId ? 'error' : ''}`} value={formData.bookId} onChange={(e) => setFormData({ ...formData, bookId: e.target.value })}>
              <option value="">Select a book</option>
              {books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
            </select>
            {errors.bookId && <span className="error-message">{errors.bookId}</span>}
          </div>
          <div className="form-group">
            <label>Title *</label>
            <input type="text" className={`form-control ${errors.title ? 'error' : ''}`} value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Note title" />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>
          <div className="form-group">
            <label>Content *</label>
            <textarea className={`form-control ${errors.content ? 'error' : ''}`} value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} placeholder="Your note or quote..." rows="4" />
            {errors.content && <span className="error-message">{errors.content}</span>}
          </div>
          <div className="input-group">
            <div className="form-group">
              <label>Page Number</label>
              <input type="number" className="form-control" value={formData.pageNumber} onChange={(e) => setFormData({ ...formData, pageNumber: e.target.value })} placeholder="Page" />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select className="form-control" value={formData.noteType} onChange={(e) => setFormData({ ...formData, noteType: e.target.value })}>
                <option value="note">Note</option>
                <option value="quote">Quote</option>
                <option value="summary">Summary</option>
                <option value="idea">Idea</option>
              </select>
            </div>
          </div>
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingNote ? 'Update' : 'Add Note'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Notes;