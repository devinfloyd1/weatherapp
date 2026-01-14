import { useState, useEffect, useRef } from 'react';
import { GeoLocation, SavedLocation } from '../types/weather';

interface LocationSearchProps {
  isOpen: boolean;
  onClose: () => void;
  searchResults: GeoLocation[];
  savedLocations: SavedLocation[];
  searching: boolean;
  onSearch: (query: string) => void;
  onSelectLocation: (location: GeoLocation) => void;
  onGetCurrentLocation: () => void;
  currentLocation: GeoLocation | null;
}

export function LocationSearch({
  isOpen,
  onClose,
  searchResults,
  savedLocations,
  searching,
  onSearch,
  onSelectLocation,
  onGetCurrentLocation,
  currentLocation,
}: LocationSearchProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim()) {
      debounceRef.current = setTimeout(() => {
        onSearch(query);
      }, 300);
    }

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, onSearch]);

  const handleSelect = (location: GeoLocation) => {
    setQuery('');
    onSelectLocation(location);
    onClose();
  };

  const formatLocationName = (location: GeoLocation | SavedLocation) => {
    if (location.state && location.country === 'US') {
      return `${location.name}, ${location.state}`;
    }
    return `${location.name}, ${location.country}`;
  };

  if (!isOpen) return null;

  return (
    <div className="location-search-overlay" onClick={onClose}>
      <div className="location-search-container" onClick={e => e.stopPropagation()}>
        <div className="search-header">
          <button className="back-button" onClick={onClose}>
            ←
          </button>
          <div className="search-input-container">
            <span className="search-icon">🔍</span>
            <input
              ref={inputRef}
              type="text"
              className="search-input"
              placeholder="Search for a city or airport"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className="clear-button" onClick={() => setQuery('')}>
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="search-content">
          {searching && (
            <div className="search-loading">
              <div className="loading-spinner" />
              <span>Searching...</span>
            </div>
          )}

          {!searching && query && searchResults.length === 0 && (
            <div className="no-results">
              No results found for "{query}"
            </div>
          )}

          {!searching && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((location, index) => (
                <button
                  key={`${location.lat}-${location.lon}-${index}`}
                  className="location-result"
                  onClick={() => handleSelect(location)}
                >
                  <span className="location-icon">📍</span>
                  <div className="location-info">
                    <div className="location-name">{location.name}</div>
                    <div className="location-details">
                      {location.state && `${location.state}, `}{location.country}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {!query && (
            <>
              <button
                className="current-location-button"
                onClick={() => {
                  onGetCurrentLocation();
                  onClose();
                }}
              >
                <span className="location-icon">📍</span>
                <span>Current Location</span>
                {currentLocation && (
                  <span className="current-location-name">
                    {formatLocationName(currentLocation)}
                  </span>
                )}
              </button>

              {savedLocations.length > 0 && (
                <div className="saved-locations">
                  <div className="section-title">Saved Locations</div>
                  {savedLocations.map((location) => (
                    <button
                      key={location.id}
                      className="saved-location-item"
                      onClick={() => handleSelect({
                        name: location.name,
                        lat: location.lat,
                        lon: location.lon,
                        country: location.country,
                        state: location.state,
                      })}
                    >
                      <span className="location-icon">⭐</span>
                      <div className="location-info">
                        <div className="location-name">{location.name}</div>
                        <div className="location-details">
                          {location.state && `${location.state}, `}{location.country}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
