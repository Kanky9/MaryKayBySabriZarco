
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  active: boolean;
  category: string;
}

export interface Category {
  id: string;
  name: string;
}
