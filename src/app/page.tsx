
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { Product } from '@/lib/types';
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import ProductCard from '@/components/product-card';
import ProductModal from '@/components/product-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SlidersHorizontal } from 'lucide-react';

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const productsCollection = collection(db, "products");
        const q = query(productsCollection, where("active", "==", true));
        const productSnapshot = await getDocs(q);
        const productList = productSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Product));
        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los productos.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [toast]);
  
  const filteredProducts = useMemo(() => {
    const sortedProducts = [...products].sort((a, b) => a.name.localeCompare(b.name));
    if (!searchTerm) {
      return sortedProducts;
    }
    return sortedProducts.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-7xl md:text-8xl font-headline text-gray-800">
          Catálogo de Productos
        </h1>
        <p className="text-lg text-muted-foreground mt-4 font-body">
          Descubre nuestra selección de productos de belleza y cuidado de la piel.
        </p>
      </div>

      <div className="mb-12 flex flex-col sm:flex-row gap-4 justify-center items-center">
         <div className="relative w-full max-w-lg">
           <Input 
             type="text"
             placeholder="Buscar productos..."
             className="pl-4 pr-4 py-2 text-base"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
         </div>
         <Button variant="outline" className="w-full sm:w-auto">
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Filtros
         </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
             <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[300px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} onSelect={() => setSelectedProduct(product)} />
          ))}
        </div>
      )}

      {selectedProduct && (
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      )}
    </div>
  );
}
