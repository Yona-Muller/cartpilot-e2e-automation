import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: Product[];
  onBuy: (productId: string) => void;
  buyingProductId: string | null;
}

export function ProductList({ products, onBuy, buyingProductId }: ProductListProps) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p>No products found matching your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onBuy={onBuy}
          isBuying={buyingProductId === product.id}
        />
      ))}
    </div>
  );
}
