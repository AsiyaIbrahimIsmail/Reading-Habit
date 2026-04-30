import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { bookService } from '../services';
import BookCard from '../components/BookCard';
import Modal from '../components/Modal';
import Rating from '../components/Rating';
import Loading from '../components/Loading';

const Books = () => {
  const { success, error: showError } = useToast();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formData, setFormData] = useState({
    title: '', author: '', genre: '', totalPages: '', currentPage: '0',
    status: 'want_to_read', rating: 0, description: ''
  });
  const [errors, setErrors] = useState({});
  const [pdfFile, setPdfFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, [searchTerm, statusFilter]);

  const fetchBooks = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      const res = await bookService.getAll(params);
      setBooks(res.data.data);
    } catch (error) {
      showError('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '', author: '', genre: '', totalPages: '', currentPage: '0',
      status: 'want_to_read', rating: 0, description: ''
    });
    setErrors({});
    setEditingBook(null);
    setPdfFile(null);
    setCoverFile(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      genre: book.genre || '',
      totalPages: book.totalPages.toString(),
      currentPage: book.currentPage.toString(),
      status: book.status,
      rating: book.rating || 0,
      description: book.description || ''
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.author.trim()) newErrors.author = 'Author is required';
    if (!formData.totalPages || parseInt(formData.totalPages) < 1) {
      newErrors.totalPages = 'Total pages must be at least 1';
    }
    const currentPage = parseInt(formData.currentPage) || 0;
    if (currentPage < 0) newErrors.currentPage = 'Current page cannot be negative';
    if (currentPage > parseInt(formData.totalPages)) {
      newErrors.currentPage = 'Current page cannot exceed total pages';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const data = {
        title: formData.title,
        author: formData.author,
        genre: formData.genre,
        totalPages: parseInt(formData.totalPages),
        currentPage: parseInt(formData.currentPage) || 0,
        rating: formData.rating || null,
        status: formData.status,
        description: formData.description
      };

      let bookId = editingBook?.id;

      if (editingBook) {
        await bookService.update(editingBook.id, data);
        success('Book updated successfully');
      } else {
        const res = await bookService.create(data);
        bookId = res.data.data.id;
      }

      if (coverFile && bookId) {
        const formDataCover = new FormData();
        formDataCover.append('cover', coverFile);
        try {
          await bookService.uploadCover(bookId, formDataCover);
        } catch (coverError) {
          console.error('Cover upload failed:', coverError);
          showError('Book saved, but cover upload failed');
        }
      }

      if (pdfFile && bookId) {
        setUploadingPdf(true);
        const formDataPdf = new FormData();
        formDataPdf.append('pdf', pdfFile);
        try {
          await bookService.uploadPdf(bookId, formDataPdf);
          success(coverFile ? 'Book, cover, and PDF uploaded successfully!' : 'Book and PDF uploaded successfully!');
        } catch (pdfError) {
          console.error('PDF upload failed:', pdfError);
          success('Book added, but PDF upload failed');
        } finally {
          setUploadingPdf(false);
        }
      } else {
        success(editingBook ? 'Book updated successfully' : 'Book added successfully');
      }

      setShowModal(false);
      resetForm();
      fetchBooks();
    } catch (error) {
      showError(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      await bookService.delete(id);
      success('Book deleted successfully');
      fetchBooks();
    } catch (error) {
      showError('Failed to delete book');
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="header">
        <h1>📚 My Books</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Book
        </button>
      </div>

      <div className="filters">
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search by title or author..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Status:</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="want_to_read">Want to Read</option>
            <option value="currently_reading">Currently Reading</option>
            <option value="completed">Completed</option>
            <option value="abandoned">Abandoned</option>
          </select>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h3>No books found</h3>
          <p>Add your first book to start tracking your reading journey!</p>
          <button className="btn btn-primary" onClick={openAddModal}>
            Add Book
          </button>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onView={(id) => navigate(`/app/books/${id}`)}
              onRead={(id) => navigate(`/app/books/${id}?tab=reader`)}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); resetForm(); }} title={editingBook ? 'Edit Book' : 'Add New Book'}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              className={`form-control ${errors.title ? 'error' : ''}`}
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter book title"
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>
          <div className="form-group">
            <label>Author *</label>
            <input
              type="text"
              name="author"
              className={`form-control ${errors.author ? 'error' : ''}`}
              value={formData.author}
              onChange={handleChange}
              placeholder="Enter author name"
            />
            {errors.author && <span className="error-message">{errors.author}</span>}
          </div>
          <div className="input-group">
            <div className="form-group">
              <label>Genre</label>
              <input
                type="text"
                name="genre"
                className="form-control"
                value={formData.genre}
                onChange={handleChange}
                placeholder="e.g., Fiction"
              />
            </div>
            <div className="form-group">
              <label>Total Pages *</label>
              <input
                type="number"
                name="totalPages"
                className={`form-control ${errors.totalPages ? 'error' : ''}`}
                value={formData.totalPages}
                onChange={handleChange}
                min="1"
                placeholder="Total pages"
              />
              {errors.totalPages && <span className="error-message">{errors.totalPages}</span>}
            </div>
          </div>
          <div className="input-group">
            <div className="form-group">
              <label>Current Page</label>
              <input
                type="number"
                name="currentPage"
                className={`form-control ${errors.currentPage ? 'error' : ''}`}
                value={formData.currentPage}
                onChange={handleChange}
                min="0"
                placeholder="Current page"
              />
              {errors.currentPage && <span className="error-message">{errors.currentPage}</span>}
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" className="form-control" value={formData.status} onChange={handleChange}>
                <option value="want_to_read">Want to Read</option>
                <option value="currently_reading">Currently Reading</option>
                <option value="completed">Completed</option>
                <option value="abandoned">Abandoned</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Rating</label>
            <Rating value={formData.rating} onChange={(val) => setFormData({ ...formData, rating: val })} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              className="form-control"
              value={formData.description}
              onChange={handleChange}
              placeholder="Book description..."
              rows="3"
            />
          </div>
          <div className="form-group">
            <label>Cover Image (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files[0])}
              style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)', width: '100%' }}
            />
            {coverFile && <small style={{ color: 'var(--success-color)' }}>Selected: {coverFile.name}</small>}
          </div>
          {!editingBook && (
            <div className="form-group">
              <label>Upload PDF (Optional)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
                style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)', width: '100%' }}
              />
              {pdfFile && <small style={{ color: 'var(--success-color)' }}>Selected: {pdfFile.name}</small>}
            </div>
          )}
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingBook ? 'Update Book' : (uploadingPdf ? 'Adding Book & PDF...' : 'Add Book')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Books;
