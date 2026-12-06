import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const stored = localStorage.getItem('cartItems');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, qty = 1, selectedVariant = '') => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product === product._id && item.selectedVariant === selectedVariant
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = Math.min(updated[existingIndex].quantity + qty, product.stock);
        updated[existingIndex].quantity = newQty;
        return updated;
      } else {
        return [
          ...prev,
          {
            product: product._id,
            title: product.title,
            price: product.price,
            image: product.images?.[0] || '',
            stock: product.stock,
            quantity: Math.min(qty, product.stock),
            selectedVariant: selectedVariant || '',
          },
        ];
      }
    });
  };

  const updateQuantity = (productId, selectedVariant, newQty) => {
    if (newQty <= 0) {
      removeFromCart(productId, selectedVariant);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.product === productId && item.selectedVariant === selectedVariant) {
          return { ...item, quantity: Math.min(newQty, item.stock) };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId, selectedVariant = '') => {
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product === productId && item.selectedVariant === selectedVariant)
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('cartItems');
  };

  // Price calculations
  const itemsPrice = Number(
    cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
  );
  // Free shipping above $100, otherwise $12 flat
  const shippingPrice = itemsPrice > 100 || itemsPrice === 0 ? 0 : 12;
  // 8% estimated sales tax
  const taxPrice = Number((itemsPrice * 0.08).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
