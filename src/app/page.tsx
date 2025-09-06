"use client";

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { mockProducts } from '@/lib/mock-data';
import ProductCard from '@/components/product-card';
import ProductModal from '@/components/product-modal';

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const activeProducts = mockProducts.filter(p => p.active);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-foreground">
          Catálogo de Productos
        </h1>
        <p className="text-lg text-muted-foreground mt-2">
          Descubre nuestra selección de productos de belleza y cuidado de la piel.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {activeProducts.map(product => (
          <ProductCard key={product.id} product={product} onSelect={() => setSelectedProduct(product)} />
        ))}
      </div>

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}
