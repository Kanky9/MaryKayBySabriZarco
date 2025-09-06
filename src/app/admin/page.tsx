
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { Product, Category } from "@/lib/types";
import { db, storage } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { v4 as uuidv4 } from 'uuid';

import { MoreHorizontal, PlusCircle, Trash2 } from "lucide-react";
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
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { ProductForm, type ProductFormValues } from "@/components/product-form";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type ProductDialogState = {
  isOpen: boolean;
  product: Product | null;
};

type CategoryDialogState = {
  isOpen: boolean;
};

type ActiveView = 'products' | 'categories';

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productDialogState, setProductDialogState] = useState<ProductDialogState>({ isOpen: false, product: null });
  const [categoryDialogState, setCategoryDialogState] = useState<CategoryDialogState>({ isOpen: false });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('products');
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
      } else if (!user.is_admin) {
        router.push("/");
      }
    }
  }, [user, authLoading, router]);

  const fetchProducts = async () => {
    if (!user || !user.is_admin) return;
    try {
      const productsCollection = collection(db, "products");
      const q = query(productsCollection, orderBy("name", "asc"));
      const productSnapshot = await getDocs(q);
      const productList = productSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Product));
      setProducts(productList);
    } catch (error) {
      console.error("Error fetching products: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron cargar los productos.",
      });
    }
  };
  
  const fetchCategories = async () => {
    if (!user || !user.is_admin) return;
    try {
      const categoriesCollection = collection(db, "categories");
      const q = query(categoriesCollection, orderBy("name", "asc"));
      const categorySnapshot = await getDocs(q);
      const categoryList = categorySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Category));
      setCategories(categoryList);
    } catch (error) {
       console.error("Error fetching categories: ", error);
       toast({
         variant: "destructive",
         title: "Error",
         description: "No se pudieron cargar las categorías.",
       });
    }
  }

  useEffect(() => {
    if (user && user.is_admin) {
      setIsLoading(true);
      Promise.all([fetchProducts(), fetchCategories()]).finally(() => setIsLoading(false));
    }
  }, [user]);

  const openProductDialog = (product: Product | null = null) => {
    setProductDialogState({ isOpen: true, product });
  };

  const closeProductDialog = () => {
    setProductDialogState({ isOpen: false, product: null });
  };
  
  const openCategoryDialog = () => {
    setNewCategoryName("");
    setCategoryDialogState({ isOpen: true });
  }

  const closeCategoryDialog = () => {
    setCategoryDialogState({ isOpen: false });
  }

  const handleProductFormSubmit = async (values: ProductFormValues) => {
    setIsSubmitting(true);
    try {
      let imageUrl = productDialogState.product?.image || '';

      if (values.image instanceof File) {
        const imageRef = ref(storage, `products/${uuidv4()}-${values.image.name}`);
        const snapshot = await uploadBytes(imageRef, values.image);
        imageUrl = await getDownloadURL(snapshot.ref);
      }
      
      const productData = {
        name: values.name,
        price: values.price,
        description: values.description,
        active: values.active,
        image: imageUrl,
        category: values.category,
      };

      if (productDialogState.product) {
        const productRef = doc(db, "products", productDialogState.product.id);
        await updateDoc(productRef, productData);
        setProducts(products.map(p => p.id === productDialogState.product!.id ? { ...p, ...productData, id: p.id } : p));
        toast({ title: "Producto actualizado", description: "El producto ha sido actualizado exitosamente." });
      } else {
        const docRef = await addDoc(collection(db, "products"), productData);
        const newProduct = { ...productData, id: docRef.id };
        setProducts([newProduct, ...products].sort((a,b) => a.name.localeCompare(b.name)));
        toast({ title: "Producto agregado", description: "El nuevo producto ha sido agregado exitosamente." });
      }
      closeProductDialog();
    } catch (error) {
       console.error("Error saving product: ", error);
       toast({ variant: "destructive", title: "Error", description: "No se pudo guardar el producto." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, "products", productId));
      setProducts(products.filter(p => p.id !== productId));
      toast({ variant: "destructive", title: "Producto eliminado", description: "El producto ha sido eliminado." });
    } catch(error) {
      console.error("Error deleting product: ", error);
      toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar el producto." });
    }
  };
  
  const handleToggleActive = async (product: Product) => {
    try {
      const productRef = doc(db, "products", product.id);
      await updateDoc(productRef, { active: !product.active });
      setProducts(products.map(p => p.id === product.id ? { ...p, active: !p.active } : p));
    } catch (error) {
       console.error("Error updating product status: ", error);
       toast({ variant: "destructive", title: "Error", description: "No se pudo actualizar el estado del producto." });
    }
  }

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setIsSubmitting(true);
    try {
      const categoryData = { name: newCategoryName.trim() };
      const docRef = await addDoc(collection(db, "categories"), categoryData);
      setCategories([...categories, { ...categoryData, id: docRef.id }].sort((a, b) => a.name.localeCompare(b.name)));
      toast({ title: "Categoría agregada", description: "La nueva categoría ha sido agregada." });
      closeCategoryDialog();
    } catch (error) {
      console.error("Error adding category:", error);
      toast({ variant: "destructive", title: "Error", description: "No se pudo agregar la categoría." });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, "categories", categoryId));
      setCategories(categories.filter(c => c.id !== categoryId));
      toast({ variant: "destructive", title: "Categoría eliminada" });
    } catch (error) {
      console.error("Error deleting category: ", error);
      toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar la categoría." });
    }
  }

  if (authLoading || !user || !user.is_admin) {
    return (
      <div className="container mx-auto py-12">
        <Skeleton className="h-12 w-1/4 mb-8" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-16 w-16 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12">
        <div className="flex items-center justify-center mb-8 border-b">
            <Button
                variant="ghost"
                onClick={() => setActiveView('products')}
                className={cn(
                    "py-4 px-6 rounded-none border-b-2",
                    activeView === 'products'
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-muted-foreground'
                )}
            >
                Gestión de Productos
            </Button>
            <Button
                variant="ghost"
                onClick={() => setActiveView('categories')}
                className={cn(
                    "py-4 px-6 rounded-none border-b-2",
                    activeView === 'categories'
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-muted-foreground'
                )}
            >
                Gestión de Categorías
            </Button>
        </div>

        {activeView === 'products' && (
             <div>
                <div className="flex items-center justify-between mb-8">
                    <div>
                    <h1 className="text-3xl font-bold">Productos</h1>
                    <p className="text-muted-foreground">Agrega, edita y elimina productos de tu catálogo.</p>
                    </div>
                    <Button onClick={() => openProductDialog()}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Agregar Producto
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                    <CardTitle>Lista de Productos</CardTitle>
                    <CardDescription>
                        Una lista de todos los productos en tu tienda.
                    </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {isLoading ? (
                        <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center space-x-4 p-4">
                            <Skeleton className="h-16 w-16 rounded-md" />
                            <div className="w-full space-y-2">
                                <Skeleton className="h-4 w-1/3" />
                                <Skeleton className="h-4 w-1/4" />
                            </div>
                            </div>
                        ))}
                        </div>
                    ) : (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead className="hidden w-[100px] sm:table-cell">
                            <span className="sr-only">Imagen</span>
                            </TableHead>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Categoría</TableHead>
                            <TableHead className="hidden md:table-cell">Precio</TableHead>
                            <TableHead>
                            <span className="sr-only">Acciones</span>
                            </TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {products.map(product => {
                            const categoryName = categories.find(c => c.id === product.category)?.name || "Sin categoría";
                            return (
                            <TableRow key={product.id}>
                            <TableCell className="hidden sm:table-cell">
                                <Image
                                alt={product.name}
                                className="aspect-square rounded-md object-cover"
                                height="64"
                                src={product.image || 'https://placehold.co/64x64'}
                                width="64"
                                data-ai-hint="cosmetic product"
                                />
                            </TableCell>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>
                                <Badge variant={product.active ? "default" : "outline"} className={product.active ? 'bg-green-500 text-white' : ''}>
                                {product.active ? "Activo" : "Inactivo"}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant="secondary">{categoryName}</Badge>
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
                                    <DropdownMenuItem onClick={() => openProductDialog(product)}>Editar</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleToggleActive(product)}>{product.active ? 'Desactivar' : 'Activar'}</DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteProduct(product.id)}>Eliminar</DropdownMenuItem>
                                </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                            </TableRow>
                        )})}
                        </TableBody>
                    </Table>
                    )}
                    </CardContent>
                </Card>
            </div>
        )}
        
        {activeView === 'categories' && (
            <div>
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">Categorías</h1>
                        <p className="text-muted-foreground">Gestiona las categorías de tus productos.</p>
                    </div>
                    <Button onClick={openCategoryDialog}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Agregar Categoría
                    </Button>
                </div>
                <Card>
                    <CardHeader>
                    <CardTitle>Lista de Categorías</CardTitle>
                     <CardDescription>
                        Todas las categorías disponibles para tus productos.
                    </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {isLoading ? (
                        <div className="space-y-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                    ) : (
                        <ul className="space-y-2">
                        {categories.map(category => (
                            <li key={category.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                            <span className="font-medium">{category.name}</span>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(category.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                            </li>
                        ))}
                        </ul>
                    )}
                    </CardContent>
                </Card>
            </div>
        )}

        <Dialog open={productDialogState.isOpen} onOpenChange={closeProductDialog}>
            <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>{productDialogState.product ? "Editar Producto" : "Agregar Producto"}</DialogTitle>
            </DialogHeader>
            <ProductForm
                product={productDialogState.product}
                categories={categories}
                onSubmit={handleProductFormSubmit}
                onCancel={closeProductDialog}
                isSubmitting={isSubmitting}
            />
            </DialogContent>
        </Dialog>
        
        <Dialog open={categoryDialogState.isOpen} onOpenChange={closeCategoryDialog}>
            <DialogContent className="sm:max-w-md">
            <form onSubmit={handleAddCategory}>
                <DialogHeader>
                    <DialogTitle>Agregar Nueva Categoría</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <Label htmlFor="category-name">Nombre de la Categoría</Label>
                    <Input 
                        id="category-name" 
                        value={newCategoryName} 
                        onChange={(e) => setNewCategoryName(e.target.value)} 
                        placeholder="Ej: Labiales"
                        disabled={isSubmitting}
                    />
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline" disabled={isSubmitting}>Cancelar</Button>
                    </DialogClose>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Agregando...' : 'Agregar'}
                    </Button>
                </DialogFooter>
            </form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
