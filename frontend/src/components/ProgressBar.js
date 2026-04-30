import React from 'react';

const ProgressBar = ({ value, max = 100, showLabel = true, className = '' }) => {
  const percentage = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;
  
  return (
    <div className={className}>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.9rem' }}>
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className="progress-bar">
        <div 
          className={`progress-fill ${percentage === 100 ? 'success' : ''}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;