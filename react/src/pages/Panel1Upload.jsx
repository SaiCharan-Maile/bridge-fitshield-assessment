import { useState, useEffect, useRef } from 'react';
import { uploadMenu } from '../mock/mockApi';
import './Panel1Upload.css';

function Panel1Upload() {
  const [file, setFile] = useState(null);
  const [uploadState, setUploadState] = useState('empty'); // empty | selected | uploading | failed | processing
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60); // 24 hours in seconds
  const [dragOver, setDragOver] = useState(false);
  const timerRef = useRef(null);
  const inputRef = useRef(null);

  const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB

  // countdown timer
  useEffect(() => {
    if (uploadState === 'processing') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [uploadState]);

  const formatTime = (seconds) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return { h, m, s };
  };

  const validateFile = (f) => {
    if (!ACCEPTED_TYPES.includes(f.type)) {
      alert('Invalid file type. Only PDF, JPG, PNG, WEBP allowed.');
      return false;
    }
    if (f.size > MAX_SIZE) {
      alert('File too large. Maximum size is 10MB.');
      return false;
    }
    return true;
  };

  const handleFileSelect = (f) => {
    if (!f) return;
    if (!validateFile(f)) return;
    setFile(f);
    setUploadState('selected');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFileSelect(f);
  };

  const handleUpload = async () => {
    setUploadState('uploading');
    try {
      await uploadMenu(file);
      setUploadState('processing');
    } catch {
      setUploadState('failed');
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const { h, m, s } = formatTime(timeLeft);

  // ── Processing / countdown screen ──
  if (uploadState === 'processing') {
    return (
      <div className='p1-processing'>
        <div className='p1-status-bar'>
          <span className='p1-status-step done'>Uploaded</span>
          <span className='p1-status-arrow'>→</span>
          <span className='p1-status-step active'>Processing</span>
          <span className='p1-status-arrow'>→</span>
          <span className='p1-status-step'>Ready for Review</span>
        </div>

        <div className='p1-timer-card'>
          <p className='p1-timer-label'>Our team is preparing your menu</p>
          <div className='p1-timer'>
            <div className='p1-time-block'>
              <span className='p1-time-number'>{h}</span>
              <span className='p1-time-unit'>Hours</span>
            </div>
            <span className='p1-time-colon'>:</span>
            <div className='p1-time-block'>
              <span className='p1-time-number'>{m}</span>
              <span className='p1-time-unit'>Minutes</span>
            </div>
            <span className='p1-time-colon'>:</span>
            <div className='p1-time-block'>
              <span className='p1-time-number'>{s}</span>
              <span className='p1-time-unit'>Seconds</span>
            </div>
          </div>
          <p className='p1-timer-sub'>We'll notify you when your menu is ready</p>
        </div>
      </div>
    );
  }

  // ── Upload screen ──
  return (
    <div className='p1-container'>
      {/* Welcome card */}
      <div className='p1-welcome-card'>
        <h2>Welcome, Raj Mehta 👋</h2>
        <p>Spice Garden is now subscribed to Bridge by Fitshield</p>
      </div>

      {/* Plan card */}
      <div className='p1-plan-card'>
        <div className='p1-plan-info'>
          <span className='p1-plan-name'>Professional Plan</span>
          <span className='p1-plan-price'>₹2,999 / month</span>
        </div>
        <span className='p1-plan-validity'>Valid for 30 days</span>
      </div>

      {/* Upload zone */}
      <div
        className={`p1-dropzone ${dragOver ? 'dragover' : ''} ${file ? 'has-file' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type='file'
          accept='.pdf,.jpg,.jpeg,.png,.webp'
          style={{ display: 'none' }}
          onChange={(e) => handleFileSelect(e.target.files[0])}
        />
        {file ? (
          <div className='p1-file-info'>
            <span className='p1-file-icon'>📄</span>
            <span className='p1-file-name'>{file.name}</span>
            <span className='p1-file-size'>{formatBytes(file.size)}</span>
          </div>
        ) : (
          <div className='p1-dropzone-placeholder'>
            <span className='p1-upload-icon'>⬆️</span>
            <p>Drag & drop your menu here</p>
            <p className='p1-upload-sub'>PDF, JPG, PNG, WEBP — Max 10MB</p>
          </div>
        )}
      </div>

      {/* Error state */}
      {uploadState === 'failed' && (
        <div className='p1-error'>
          Upload failed. Please try again.
          <button onClick={() => setUploadState('selected')}>Retry</button>
        </div>
      )}

      {/* Upload button */}
      <button
        className='p1-upload-btn'
        disabled={!file || uploadState === 'uploading'}
        onClick={handleUpload}
      >
        {uploadState === 'uploading' ? <span className='p1-spinner' /> : 'Upload Menu'}
      </button>
    </div>
  );
}

export default Panel1Upload;
