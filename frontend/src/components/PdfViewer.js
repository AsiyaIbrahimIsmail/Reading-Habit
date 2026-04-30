import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PdfViewer = ({ url, onClose }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  const onDocumentLoadError = (err) => {
    setError('Failed to load PDF');
    setLoading(false);
    console.error(err);
  };

  const goToPrevPage = () => setPageNumber(prev => Math.max(prev - 1, 1));
  const goToNextPage = () => setPageNumber(prev => Math.min(prev + 1, numPages));

  const zoomIn = () => setScale(prev => Math.min(prev + 0.25, 3));
  const zoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.5));

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.9)',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '15px 20px',
        backgroundColor: '#1a1a1a',
        borderBottom: '1px solid #333'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={goToPrevPage} disabled={pageNumber <= 1} className="btn btn-secondary" style={{ padding: '8px 12px' }}>
            ← Prev
          </button>
          <span style={{ color: 'white' }}>
            Page {pageNumber} of {numPages || '...'}
          </span>
          <button onClick={goToNextPage} disabled={pageNumber >= numPages} className="btn btn-secondary" style={{ padding: '8px 12px' }}>
            Next →
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <button onClick={zoomOut} className="btn btn-secondary" style={{ padding: '8px 12px' }}>−</button>
          <span style={{ color: 'white', minWidth: '60px', textAlign: 'center' }}>{Math.round(scale * 100)}%</span>
          <button onClick={zoomIn} className="btn btn-secondary" style={{ padding: '8px 12px' }}>+</button>
        </div>
        <button onClick={onClose} className="btn btn-danger" style={{ padding: '8px 16px' }}>
          Close
        </button>
      </div>
      
      <div style={{
        flex: 1,
        overflow: 'auto',
        display: 'flex',
        justifyContent: 'center',
        padding: '20px'
      }}>
        {loading && (
          <div style={{ color: 'white', display: 'flex', alignItems: 'center' }}>
            Loading PDF...
          </div>
        )}
        {error && (
          <div style={{ color: '#ff6b6b', display: 'flex', alignItems: 'center' }}>
            {error}
          </div>
        )}
        <Document
          file={url}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
        >
          <Page pageNumber={pageNumber} scale={scale} />
        </Document>
      </div>
    </div>
  );
};

export default PdfViewer;
