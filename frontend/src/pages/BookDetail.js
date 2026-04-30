import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { bookService, noteService, sessionService } from '../services';
import ProgressBar from '../components/ProgressBar';
import Rating from '../components/Rating';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import PdfViewer from '../components/PdfViewer';

const BookDetail = () => {
  const { id } = useParams();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [book, setBook] = useState(null);
  const [notes, setNotes] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'reader' ? 'reader' : 'details');
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [progressData, setProgressData] = useState({ currentPage: '' });
  const [noteData, setNoteData] = useState({ title: '', content: '', pageNumber: '', noteType: 'note' });
  const [sessionData, setSessionData] = useState({ startPage: '', endPage: '', timeSpent: '', date: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showPdfReader, setShowPdfReader] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const API_BASE_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5001';
  const pdfUrl = book?.pdfFile ? `${API_BASE_URL}${book.pdfFile}` : null;

  useEffect(() => {
    fetchBookData();
  }, [id]);

  useEffect(() => {
    if (searchParams.get('tab') === 'reader') {
      setActiveTab('reader');
    }
  }, [searchParams]);

  const fetchBookData = async () => {
    try {
      const [bookRes, notesRes, sessionsRes] = await Promise.all([
        bookService.getById(id),
        noteService.getByBook(id),
        sessionService.getAll({ bookId: id })
      ]);
      setBook(bookRes.data.data);
      setNotes(notesRes.data.data);
      setSessions(sessionsRes.data.data);
    } catch (error) {
      showError('Failed to load book details');
      navigate('/app/books');
    } finally {
      setLoading(false);
    }
  };

  const statusLabels = {
    want_to_read: 'Want to Read',
    currently_reading: 'Currently Reading',
    completed: 'Completed',
    abandoned: 'Abandoned'
  };

  const statusBadgeClass = {
    want_to_read: 'badge-warning',
    currently_reading: 'badge-primary',
    completed: 'badge-success',
    abandoned: 'badge-danger'
  };

  if (loading) return <Loading />;

  const handleUpdateProgress = async (e) => {
    e.preventDefault();
    const currentPage = parseInt(progressData.currentPage);
    if (isNaN(currentPage) || currentPage < 0) {
      setErrors({ currentPage: 'Invalid page number' });
      return;
    }
    if (currentPage > book.totalPages) {
      setErrors({ currentPage: `Cannot exceed ${book.totalPages} pages` });
      return;
    }
    try {
      await bookService.updateProgress(id, currentPage);
      success('Progress updated!');
      setShowProgressModal(false);
      fetchBookData();
    } catch (error) {
      showError('Failed to update progress');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteData.title.trim() || !noteData.content.trim()) {
      setErrors({ title: 'Title and content are required' });
      return;
    }
    try {
      await noteService.create({
        bookId: id,
        title: noteData.title,
        content: noteData.content,
        pageNumber: noteData.pageNumber || null,
        noteType: noteData.noteType
      });
      success('Note added!');
      setShowNoteModal(false);
      setNoteData({ title: '', content: '', pageNumber: '', noteType: 'note' });
      fetchBookData();
    } catch (error) {
      showError('Failed to add note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await noteService.delete(noteId);
      success('Note deleted');
      fetchBookData();
    } catch (error) {
      showError('Failed to delete note');
    }
  };

  const handleAddSession = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!sessionData.startPage) newErrors.startPage = 'Required';
    if (!sessionData.endPage) newErrors.endPage = 'Required';
    if (!sessionData.timeSpent) newErrors.timeSpent = 'Required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    try {
      await sessionService.create({
        bookId: id,
        startPage: parseInt(sessionData.startPage),
        endPage: parseInt(sessionData.endPage),
        timeSpent: parseInt(sessionData.timeSpent),
        date: sessionData.date || new Date().toISOString(),
        notes: sessionData.notes
      });
      success('Session recorded!');
      setShowSessionModal(false);
      setSessionData({ startPage: '', endPage: '', timeSpent: '', date: '', notes: '' });
      fetchBookData();
    } catch (error) {
      showError('Failed to record session');
    }
  };

  const handleUploadPdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      showError('Only PDF files are allowed');
      return;
    }

    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      await bookService.uploadPdf(id, formData);
      success('PDF uploaded successfully!');
      setShowPdfModal(false);
      fetchBookData();
    } catch (error) {
      showError('Failed to upload PDF');
    } finally {
      setUploadingPdf(false);
    }
  };

  return (
    <div>
      <button className="btn btn-secondary" onClick={() => navigate('/app/books')} style={{ marginBottom: '20px' }}>
        ← Back to Books
      </button>

      <div className="card" style={{ marginBottom: '25px' }}>
        <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
          <div style={{ width: '150px', height: '200px', background: 'linear-gradient(135deg, var(--secondary-color), var(--primary-color))', borderRadius: 'var(--border-radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem', color: 'white' }}>
            📖
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>{book.title}</h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>by {book.author}</p>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <span className={`badge ${statusBadgeClass[book.status]}`}>{statusLabels[book.status]}</span>
              {book.genre && <span className="badge badge-info">{book.genre}</span>}
              {book.rating && <span className="badge badge-warning">{'★'.repeat(parseInt(book.rating))}</span>}
            </div>
            {book.description && <p style={{ marginBottom: '20px' }}>{book.description}</p>}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => { setProgressData({ currentPage: book.currentPage.toString() }); setShowProgressModal(true); }}>
                Update Progress
              </button>
              <button className="btn btn-success" onClick={() => setShowSessionModal(true)}>
                Log Session
              </button>
              <button className="btn btn-outline" onClick={() => setShowNoteModal(true)}>
                Add Note
              </button>
              {book.pdfFile ? (
                <button className="btn btn-info" onClick={() => setActiveTab('reader')}>
                  Read Book
                </button>
              ) : (
                <button className="btn btn-secondary" onClick={() => setShowPdfModal(true)}>
                  Upload PDF
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tabs">
          <button className={`tab ${activeTab === 'details' ? 'active' : ''}`} onClick={() => setActiveTab('details')}>Details</button>
          <button className={`tab ${activeTab === 'reader' ? 'active' : ''}`} onClick={() => setActiveTab('reader')}>Read Book</button>
          <button className={`tab ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>Notes ({notes.length})</button>
          <button className={`tab ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>Sessions ({sessions.length})</button>
        </div>

        {activeTab === 'details' && (
          <div>
            <h3 style={{ marginBottom: '20px' }}>Reading Progress</h3>
            <ProgressBar value={book.currentPage} max={book.totalPages} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
              <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '5px' }}>Current Page</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{book.currentPage}</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '5px' }}>Total Pages</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{book.totalPages}</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '5px' }}>Progress</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{book.progressPercentage}%</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--light-bg)', borderRadius: 'var(--border-radius)' }}>
                <div style={{ color: 'var(--text-secondary)', marginBottom: '5px' }}>Rating</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700' }}>{book.rating ? `${book.rating}/5` : 'N/A'}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reader' && (
          <div>
            {pdfUrl ? (
              <div className="book-reader">
                <div className="reader-toolbar">
                  <div>
                    <h3>{book.title}</h3>
                    <p>Continue reading from your saved PDF.</p>
                  </div>
                  <div className="reader-actions">
                    <button className="btn btn-outline" onClick={() => setShowPdfReader(true)}>
                      Fullscreen
                    </button>
                    <button className="btn btn-secondary" onClick={() => setShowPdfModal(true)}>
                      Replace PDF
                    </button>
                  </div>
                </div>
                <iframe
                  className="book-reader-frame"
                  src={pdfUrl}
                  title={`${book.title} PDF reader`}
                />
              </div>
            ) : (
              <div className="empty-state">
                <p>No PDF has been uploaded for this book yet.</p>
                <button className="btn btn-primary" onClick={() => setShowPdfModal(true)}>
                  Upload PDF to Read
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div>
            {notes.length === 0 ? (
              <div className="empty-state">
                <p>No notes yet. Add your first note!</p>
              </div>
            ) : (
              <div className="notes-list">
                {notes.map((note) => (
                  <div key={note.id} className={`note-card ${note.noteType}`}>
                    <div className="note-header">
                      <div>
                        <div className="note-title">{note.title}</div>
                        <div className="note-meta">
                          <span className={`badge badge-${note.noteType === 'quote' ? 'warning' : note.noteType === 'summary' ? 'success' : 'primary'}`}>
                            {note.noteType}
                          </span>
                          {note.pageNumber && <span>Page {note.pageNumber}</span>}
                        </div>
                      </div>
                      <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => handleDeleteNote(note.id)}>Delete</button>
                    </div>
                    <div className="note-content">{note.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'sessions' && (
          <div>
            {sessions.length === 0 ? (
              <div className="empty-state">
                <p>No reading sessions recorded yet.</p>
              </div>
            ) : (
              <div className="sessions-list">
                {sessions.map((session) => (
                  <div key={session.id} className="session-card">
                    <div className="session-header">
                      <div>
                        <div className="session-date">{new Date(session.date).toLocaleDateString()}</div>
                      </div>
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
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={showProgressModal} onClose={() => setShowProgressModal(false)} title="Update Progress">
        <form onSubmit={handleUpdateProgress}>
          <div className="form-group">
            <label>Current Page</label>
            <input type="number" className={`form-control ${errors.currentPage ? 'error' : ''}`} value={progressData.currentPage} onChange={(e) => setProgressData({ currentPage: e.target.value })} min="0" max={book.totalPages} />
            {errors.currentPage && <span className="error-message">{errors.currentPage}</span>}
            <small style={{ color: 'var(--text-secondary)' }}>Total pages: {book.totalPages}</small>
          </div>
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowProgressModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Update</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} title="Add Note">
        <form onSubmit={handleAddNote}>
          <div className="form-group">
            <label>Title *</label>
            <input type="text" className="form-control" value={noteData.title} onChange={(e) => setNoteData({ ...noteData, title: e.target.value })} placeholder="Note title" />
          </div>
          <div className="form-group">
            <label>Content *</label>
            <textarea className="form-control" value={noteData.content} onChange={(e) => setNoteData({ ...noteData, content: e.target.value })} placeholder="Your note or quote..." rows="4" />
          </div>
          <div className="input-group">
            <div className="form-group">
              <label>Page Number</label>
              <input type="number" className="form-control" value={noteData.pageNumber} onChange={(e) => setNoteData({ ...noteData, pageNumber: e.target.value })} placeholder="Page" />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select className="form-control" value={noteData.noteType} onChange={(e) => setNoteData({ ...noteData, noteType: e.target.value })}>
                <option value="note">Note</option>
                <option value="quote">Quote</option>
                <option value="summary">Summary</option>
                <option value="idea">Idea</option>
              </select>
            </div>
          </div>
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowNoteModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Note</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showSessionModal} onClose={() => setShowSessionModal(false)} title="Log Reading Session">
        <form onSubmit={handleAddSession}>
          <div className="input-group">
            <div className="form-group">
              <label>Start Page *</label>
              <input type="number" className={`form-control ${errors.startPage ? 'error' : ''}`} value={sessionData.startPage} onChange={(e) => setSessionData({ ...sessionData, startPage: e.target.value })} min="0" />
            </div>
            <div className="form-group">
              <label>End Page *</label>
              <input type="number" className={`form-control ${errors.endPage ? 'error' : ''}`} value={sessionData.endPage} onChange={(e) => setSessionData({ ...sessionData, endPage: e.target.value })} min="0" />
            </div>
          </div>
          <div className="form-group">
            <label>Time Spent (minutes) *</label>
            <input type="number" className={`form-control ${errors.timeSpent ? 'error' : ''}`} value={sessionData.timeSpent} onChange={(e) => setSessionData({ ...sessionData, timeSpent: e.target.value })} min="0" />
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" className="form-control" value={sessionData.date} onChange={(e) => setSessionData({ ...sessionData, date: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea className="form-control" value={sessionData.notes} onChange={(e) => setSessionData({ ...sessionData, notes: e.target.value })} placeholder="Session notes..." rows="3" />
          </div>
          <div className="modal-footer" style={{ padding: 0, border: 'none', marginTop: '20px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowSessionModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Record Session</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showPdfModal} onClose={() => setShowPdfModal(false)} title="Upload PDF">
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ marginBottom: '20px', padding: '40px', border: '2px dashed var(--border-color)', borderRadius: 'var(--border-radius)', cursor: 'pointer' }}>
            <input type="file" accept="application/pdf" onChange={handleUploadPdf} id="pdf-upload" style={{ display: 'none' }} />
            <label htmlFor="pdf-upload" style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📄</div>
              <p>Click to select PDF file</p>
              <small style={{ color: 'var(--text-secondary)' }}>Maximum file size: 50MB</small>
            </label>
          </div>
          {uploadingPdf && <p>Uploading...</p>}
          <button type="button" className="btn btn-secondary" onClick={() => setShowPdfModal(false)}>Cancel</button>
        </div>
      </Modal>

      {showPdfReader && pdfUrl && (
        <PdfViewer 
          url={pdfUrl}
          onClose={() => setShowPdfReader(false)}
        />
      )}
    </div>
  );
};

export default BookDetail;
