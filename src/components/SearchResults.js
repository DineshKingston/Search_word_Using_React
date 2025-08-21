import React from 'react';
import { Search } from 'lucide-react';
import './SearchResults.css';

const SearchResults = ({ results, searchTerm, totalCount, fileName, isLoading }) => {
  const highlightSearchTerm = (sentence, term) => {
    if (!term) return sentence;
    
    const regex = new RegExp(`\\b(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
    return sentence.replace(regex, '<span class="highlight">$1</span>');
  };

  if (isLoading && searchTerm) {
    return (
      <div className="results-section">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Searching in document...</p>
        </div>
      </div>
    );
  }

  if (searchTerm && results.length === 0 && !isLoading) {
    return (
      <div className="results-section">
        <div className="no-results">
          <Search className="no-results-icon" />
          <h3 className="no-results-title">No Results Found</h3>
          <p className="no-results-text">
            The word "{searchTerm}" was not found in {fileName}.
          </p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="results-section">
      <div className="results-container">
        <div className="results-header">
          <h2 className="results-title">Search Results</h2>
          <div className="results-summary">
            <p>
              Found <span className="highlight-count">"{searchTerm}"</span> 
              <strong> {totalCount} time{totalCount !== 1 ? 's' : ''}</strong> 
              in <strong>{results.length} sentence{results.length !== 1 ? 's' : ''}</strong>
            </p>
            <p className="file-info">in {fileName}</p>
          </div>
        </div>
        
        <div className="results-list">
          {results.map((result, index) => (
            <div key={index} className="result-item">
              <div className="result-number">
                {result.occurrenceNumber}
              </div>
              <div className="result-content">
                <div 
                  className="result-sentence"
                  dangerouslySetInnerHTML={{ 
                    __html: highlightSearchTerm(result.sentence, searchTerm) 
                  }}
                />
                {result.matchCount > 1 && (
                  <p className="match-count">
                    {result.matchCount} matches in this sentence
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;