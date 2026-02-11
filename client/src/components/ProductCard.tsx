import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onBuy: (productId: string) => void;
  isBuying: boolean;
}

export function ProductCard({ product, onBuy, isBuying }: ProductCardProps) {
  return (
    <div className="product-card">
      {product.imageUrl && (
        <img
          className="product-image"
          src={product.imageUrl}
          alt={product.title}
        />
      )}
      <div className="product-info">
        <h3 className="product-title">{product.title}</h3>
        <p className="product-price">${product.price.toFixed(2)}</p>
        <p className="product-source">Source: {product.source}</p>
      </div>
      <button
        className="btn btn-primary"
        onClick={() => onBuy(product.id)}
        disabled={isBuying}
      >
        {isBuying ? 'Processing...' : 'Buy'}
      </button>
    </div>
  );
}
