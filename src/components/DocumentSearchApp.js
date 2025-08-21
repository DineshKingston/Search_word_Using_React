import React, { useState, useCallback } from 'react';
import FileUpload from './FileUpload';
import SearchBar from './SearchBar';
import SearchResults from './SearchResults';
import DocumentProcessor from '../services/DocumentProcessor';
import './DocumentSearchApp.css';

const DocumentSearchApp = () => {
  const [file, setFile] = useState(null);
  const [documentText, setDocumentText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = useCallback(async (uploadedFile) => {
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setError('');
    setIsLoading(true);
    setSearchResults([]);
    setTotalCount(0);

    try {
      const processor = new DocumentProcessor();
      const extractedText = await processor.processFile(uploadedFile);
      setDocumentText(extractedText);
    } catch (err) {
      setError(err.message);
      setFile(null);
      setDocumentText('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearch = useCallback((term) => {
    if (!documentText || !term.trim()) {
      setError('Please upload a document and enter a search term');
      return;
    }

    setSearchTerm(term);
    setError('');
    setIsLoading(true);

    try {
      const processor = new DocumentProcessor();
      const results = processor.searchInText(documentText, term.trim());
      setSearchResults(results.occurrences);
      setTotalCount(results.totalCount);
    } catch (err) {
      setError('Error searching document: ' + err.message);
      setSearchResults([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [documentText]);

  const handleClearFile = () => {
    setFile(null);
    setDocumentText('');
    setSearchResults([]);
    setTotalCount(0);
    setSearchTerm('');
    setError('');
  };

  return (
    <div className="document-search-app">
      <div className="container">
        <header className="app-header">
          <h1 className="app-title">Document Word Search</h1>
          <p className="app-subtitle">Upload PDF or DOCX files and search for specific words</p>
        </header>

        <FileUpload 
          file={file}
          onFileUpload={handleFileUpload}
          onClearFile={handleClearFile}
          isLoading={isLoading}
        />

        {file && (
          <SearchBar 
            searchTerm={searchTerm}
            onSearch={handleSearch}
            isLoading={isLoading}
          />
        )}

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        <SearchResults 
          results={searchResults}
          searchTerm={searchTerm}
          totalCount={totalCount}
          fileName={file?.name}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};

export default DocumentSearchApp;