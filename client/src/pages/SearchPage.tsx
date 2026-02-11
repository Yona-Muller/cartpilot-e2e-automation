import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../hooks/useSearch';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorBanner } from '../components/ErrorBanner';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const { search, isLoading, error } = useSearch();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const maxPriceNum = maxPrice ? parseFloat(maxPrice) : undefined;
      const products = await search(query.trim(), maxPriceNum);
      navigate('/results', { state: { products, query, maxPrice: maxPriceNum } });
    } catch {
      // Error is handled by useSearch hook
    }
  };

  return (
    <div className="search-page">
      <div className="search-card">
        <h2>Search Products</h2>
        <p className="search-description">
          Search products on Automation Exercise via browser automation
        </p>
        <form onSubmit={handleSubmit} className="search-form">
          <div className="form-group">
            <label htmlFor="query">Search Query</label>
            <input
              id="query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., tshirt, jeans, dress"
              required
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="maxPrice">Max Price (optional)</label>
            <input
              id="maxPrice"
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="e.g., 500"
              min="0"
              step="1"
              disabled={isLoading}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isLoading || !query.trim()}>
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {isLoading && <LoadingSpinner message="Launching browser and scraping products..." />}
        {error && <ErrorBanner message={error} />}
      </div>
    </div>
  );
}
