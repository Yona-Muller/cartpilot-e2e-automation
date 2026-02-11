import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Product } from '../types';
import { ProductList } from '../components/ProductList';
import { ErrorBanner } from '../components/ErrorBanner';
import { usePurchase } from '../hooks/usePurchase';

interface LocationState {
  products: Product[];
  query: string;
  maxPrice?: number;
}

export function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;
  const { startPurchase, error: purchaseError } = usePurchase();
  const [buyingProductId, setBuyingProductId] = useState<string | null>(null);

  if (!state?.products) {
    navigate('/');
    return null;
  }

  const handleBuy = async (productId: string) => {
    setBuyingProductId(productId);
    const productIndex = state.products.findIndex((p) => p.id === productId);
    try {
      const requestId = await startPurchase(productId, productIndex, state.query);
      navigate(`/purchase/${requestId}`);
    } catch {
      setBuyingProductId(null);
    }
  };

  return (
    <div className="results-page">
      <div className="results-header">
        <h2>Search Results</h2>
        <p>
          Found {state.products.length} product{state.products.length !== 1 ? 's' : ''} for
          &quot;{state.query}&quot;
          {state.maxPrice !== undefined && ` (max Rs. ${state.maxPrice})`}
        </p>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          New Search
        </button>
      </div>

      {purchaseError && <ErrorBanner message={purchaseError} />}

      <ProductList
        products={state.products}
        onBuy={handleBuy}
        buyingProductId={buyingProductId}
      />
    </div>
  );
}
