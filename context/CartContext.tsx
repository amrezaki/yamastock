// context/CartContext.tsx
import React, { createContext, useContext, useState } from 'react';
import { Product } from '../services/productService';

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  minQuantity?: number;
  imageUrl?: string;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  getCartItemCount: () => number;
  getCartTotal: () => number;
};

const CartContext = createContext({} as CartContextType);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState([] as CartItem[]);

  const addToCart = (product: Product, quantity: number) => {
    const finalQuantity = Math.max(quantity || 1, 1); // S'assurer que la quantité est au moins 1
    console.log('🔍 [ADDTOCART DEBUG] Adding product:', product.name, 'with quantity:', finalQuantity);
    console.log('🔍 [ADDTOCART DEBUG] Product details:', product);
    
    // Validation de la quantité minimale
    const minQuantity = product.minQuantity || 1;
    if (finalQuantity < minQuantity) {
              throw new Error(`La quantité minimale requise pour commander ce produit est de ${minQuantity} unité(s)`);
    }

    setCart((prev: CartItem[]) => {
      console.log('🔍 [ADDTOCART DEBUG] Current cart before add:', prev);
      const existing = prev.find((i: CartItem) => i.id === product.id);
      if (existing) {
        const updatedCart = prev.map((i: CartItem) =>
          i.id === product.id ? { ...i, quantity: i.quantity + finalQuantity } : i
        );
        console.log('🔍 [ADDTOCART DEBUG] Updated existing item, new cart:', updatedCart);
        return updatedCart;
      }
      const newItem = { 
        id: product.id, 
        name: product.name, 
        price: product.price, 
        quantity: finalQuantity,
        minQuantity: product.minQuantity,
        imageUrl: product.imageUrl 
      };
      const newCart = [...prev, newItem];
      console.log('🔍 [ADDTOCART DEBUG] Added new item, new cart:', newCart);
      return newCart;
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prev: CartItem[]) => prev.filter((i: CartItem) => i.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    setCart((prev: CartItem[]) =>
      prev.map((i: CartItem) =>
        i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const getCartItemCount = () => {
    return cart.reduce((total: number, item: CartItem) => total + (Number(item.quantity) || 0), 0);
  };

  const getCartTotal = () => {
    const total = cart.reduce((total: number, item: CartItem) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;
      console.log('🔍 [CART TOTAL DEBUG] Item:', item.name, 'Price:', price, 'Quantity:', quantity, 'Subtotal:', price * quantity);
      return total + (price * quantity);
    }, 0);
    console.log('🔍 [CART TOTAL DEBUG] Final total:', total);
    return total;
  };

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart, 
      getCartItemCount,
      getCartTotal 
    }}>
      {children}
    </CartContext.Provider>
  );
};
