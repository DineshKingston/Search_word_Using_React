import React, { useState } from 'react';
import { Search } from 'lucide-react';
import './SearchBar.css';

const SearchBar = ({ searchTerm, onSearch, isLoading }) => {
  const [inputValue, setInputValue] = useState(searchTerm);

  const handleSearch = () => {
    onSearch(inputValue);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="search-section">
      <div className="search-container">
        <h2 className="search-title">Search in Document</h2>
        <div className="search-input-group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter word to search..."
            className="search-input"
            disabled={isLoading}
          />
          <button
            onClick={handleSearch}
            disabled={isLoading || !inputValue.trim()}
            className="search-button"
          >
            <Search className="search-icon" />
            <span>{isLoading ? 'Searching...' : 'Search'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchBar;