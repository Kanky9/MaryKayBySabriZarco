"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { mockProducts as initialProducts } from "@/lib/mock-data";

import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProductForm } from "@/components/product-form";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

type DialogState = {
  isOpen: boolean;
  product: Product | null;
};

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [dialogState, setDialogState] = useState<DialogState>({ isOpen: false, product: null });
  const { toast } = useToast();

  const openDialog = (product: Product | null = null) => {
    setDialogState({ isOpen: true, product });
  };

  const closeDialog = () => {
    setDialogState({ isOpen: false, product: null });
  };

  const handleFormSubmit = (values: Omit<Product, 'id'>) => {
    if (dialogState.product) {
      // Edit existing product
      setProducts(products.map(p => p.id === dialogState.product!.id ? { ...p, ...values } : p));
      toast({ title: "Producto actualizado", description: "El producto ha sido actualizado exitosamente." });
    } else {
      // Add new product
      const newProduct = { ...values, id: (products.length + 1).toString() };
      setProducts([newProduct, ...products]);
      toast({ title: "Producto agregado", description: "El nuevo producto ha sido agregado exitosamente." });
    }
    closeDialog();
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(products.filter(p => p.id !== productId));
    toast({ variant: "destructive", title: "Producto eliminado", description: "El producto ha sido eliminado." });
  };
  
  const handleToggleActive = (productId: string) => {
    setProducts(products.map(p => p.id === productId ? { ...p, active: !p.active } : p));
  }

  return (
    <div className="container mx-auto py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Productos</h1>
          <p className="text-muted-foreground">Agrega, edita y elimina productos de tu catálogo.</p>
        </div>
        <Button onClick={() => openDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Agregar Producto
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Productos</CardTitle>
          <CardDescription>
            Una lista de todos los productos en tu tienda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Imagen</span>
                </TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="hidden md:table-cell">Precio</TableHead>
                <TableHead>
                  <span className="sr-only">Acciones</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="hidden sm:table-cell">
                    <Image
                      alt={product.name}
                      className="aspect-square rounded-md object-cover"
                      height="64"
                      src={product.image}
                      width="64"
                      data-ai-hint="cosmetic product"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant={product.active ? "default" : "outline"} className={product.active ? 'bg-green-100 text-green-800' : ''}>
                      {product.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    ${product.price.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openDialog(product)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleActive(product.id)}>{product.active ? 'Desactivar' : 'Activar'}</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteProduct(product.id)}>Eliminar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogState.isOpen} onOpenChange={closeDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{dialogState.product ? "Editar Producto" : "Agregar Producto"}</DialogTitle>
          </DialogHeader>
          <ProductForm
            product={dialogState.product}
            onSubmit={handleFormSubmit}
            onCancel={closeDialog}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
