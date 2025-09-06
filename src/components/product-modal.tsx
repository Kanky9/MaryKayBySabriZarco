"use client";

import Image from "next/image";
import type { Product } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import WhatsappButton from "./whatsapp-button";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

// Placeholder phone number. Replace with the actual number.
const PHONE_NUMBER = "5491122334455";

export default function ProductModal({ product, onClose }: ProductModalProps) {
  return (
    <Dialog open={!!product} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-4xl p-0">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-square">
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover rounded-l-lg"
              data-ai-hint="cosmetic product"
            />
          </div>
          <div className="flex flex-col p-8">
            <DialogHeader className="text-left">
              <DialogTitle className="text-3xl font-headline font-bold mb-2">{product.name}</DialogTitle>
              <p className="text-2xl font-headline font-semibold text-primary">${product.price.toFixed(2)}</p>
            </DialogHeader>
            <DialogDescription className="text-base text-muted-foreground mt-4 flex-grow">
              {product.description}
            </DialogDescription>
            <DialogFooter className="mt-8 sm:justify-start">
              <WhatsappButton productName={product.name} phoneNumber={PHONE_NUMBER} />
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
