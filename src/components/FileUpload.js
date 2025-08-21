import React, { useState, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import './FileUpload.css';

const FileUpload = ({ file, onFileUpload, onClearFile, isLoading }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const validateFile = (file) => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const allowedTypes = ['.pdf', '.docx'];
    const fileName = file.name.toLowerCase();
    
    if (file.size > maxSize) {
      throw new Error('File size must be less than 50MB');
    }
    
    if (!allowedTypes.some(type => fileName.endsWith(type))) {
      throw new Error('Only PDF and DOCX files are supported');
    }
    
    return true;
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    
    if (droppedFile) {
      try {
        validateFile(droppedFile);
        simulateUploadProgress();
        onFileUpload(droppedFile);
      } catch (error) {
        console.error('File validation error:', error.message);
      }
    }
  }, [onFileUpload]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      try {
        validateFile(selectedFile);
        simulateUploadProgress();
        onFileUpload(selectedFile);
      } catch (error) {
        console.error('File validation error:', error.message);
      }
    }
  };

  const simulateUploadProgress = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const getFileIcon = () => {
    if (!file) return <Upload className="upload-icon" />;
    
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.pdf')) {
      return <FileText className="file-icon uploaded pdf" />;
    } else if (fileName.endsWith('.docx')) {
      return <FileText className="file-icon uploaded docx" />;
    }
    return <FileText className="file-icon uploaded" />;
  };

  return (
    <div className="file-upload-section">
      <div
        className={`file-upload-area ${isDragOver ? 'drag-over' : ''} ${file ? 'file-uploaded' : ''} ${isLoading ? 'processing' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {file ? (
          <div className="file-info fade-in">
            {getFileIcon()}
            <div className="file-details">
              <p className="file-name">{file.name}</p>
              <p className="file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              {isLoading && (
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              )}
              {!isLoading && (
                <div className="upload-success">
                  <CheckCircle size={16} />
                  <span>Ready to search</span>
                </div>
              )}
            </div>
            <button
              onClick={onClearFile}
              className="clear-button"
              disabled={isLoading}
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <div className="upload-prompt">
            {getFileIcon()}
            <h3 className="upload-title">Drop your document here</h3>
            <p className="upload-subtitle">or click to browse files</p>
            <p className="upload-info">Supports PDF and DOCX files (max 50MB)</p>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="file-input"
              disabled={isLoading}
            />
            <button className="browse-button" disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Choose File'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;