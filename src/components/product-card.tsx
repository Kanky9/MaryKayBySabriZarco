"use client";

import Image from "next/image";
import type { Product } from "@/lib/types";
import {
  Card,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import WhatsappButton from "./whatsapp-button";

interface ProductCardProps {
  product: Product;
  onSelect: () => void;
}

const PHONE_NUMBER = "5491122334455";

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-2 rounded-2xl border-none shadow-lg">
      <div className="cursor-pointer relative" onClick={onSelect}>
        <div className="aspect-square w-full overflow-hidden rounded-t-2xl">
            <Image
                src={product.image}
                alt={product.name}
                width={600}
                height={600}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                data-ai-hint="cosmetic product"
            />
        </div>
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <p className="text-white font-bold text-lg">Ver Detalles</p>
        </div>
      </div>
      <div className="p-5 bg-white flex flex-col flex-grow rounded-b-2xl">
        <h3 className="text-lg font-bold text-gray-800 truncate">{product.name}</h3>
        <p className="text-2xl font-bold text-gray-900 mt-1">${product.price.toFixed(2)}</p>
        <CardContent className="p-0 mt-2 min-h-[40px] flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        </CardContent>
        <CardFooter className="p-0 mt-4">
          <WhatsappButton productName={product.name} phoneNumber={PHONE_NUMBER} />
        </CardFooter>
      </div>
    </Card>
  );
}
