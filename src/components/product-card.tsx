"use client";

import Image from "next/image";
import type { Product } from "@/lib/types";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import WhatsappButton from "./whatsapp-button";

interface ProductCardProps {
  product: Product;
  onSelect: () => void;
}

// Placeholder phone number. Replace with the actual number.
const PHONE_NUMBER = "5491122334455";

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <div className="cursor-pointer" onClick={onSelect}>
        <div className="aspect-square w-full overflow-hidden">
            <Image
                src={product.image}
                alt={product.name}
                width={600}
                height={600}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                data-ai-hint="cosmetic product"
            />
        </div>
      </div>
      <CardHeader className="flex-grow">
        <CardTitle className="h-12 text-base font-bold line-clamp-2">{product.name}</CardTitle>
        <p className="text-xl font-headline font-bold text-foreground">${product.price.toFixed(2)}</p>
      </CardHeader>
      <CardContent className="min-h-[40px]">
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
      </CardContent>
      <CardFooter>
        <WhatsappButton productName={product.name} phoneNumber={PHONE_NUMBER} />
      </CardFooter>
    </Card>
  );
}
