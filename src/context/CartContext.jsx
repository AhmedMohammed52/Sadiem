import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "sadeem_cart";

const normalizeCart = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    ...item,
    cartItemKey: item.cartItemKey || (item.variantId ? `variant:${item.variantId}` : `product:${item.productId || item.id}`),
    productId: item.productId || item.id,
  }));

function getInitialCart() {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    return savedCart ? normalizeCart(JSON.parse(savedCart)) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(getInitialCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    const productId = product.productId || product.id;
    const variantId = product.variantId || product.selectedVariant?.id || null;
    if (product.hasVariants && !variantId) return;

    const cartItemKey = variantId ? `variant:${variantId}` : `product:${productId}`;
    setCart((prev) => {
      const exists = prev.find((item) => item.cartItemKey === cartItemKey);
      if (exists) {
        return prev.map((item) =>
          item.cartItemKey === cartItemKey
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [...prev, {
        ...product,
        id: productId,
        productId,
        variantId,
        variantLabel: product.variantLabel || product.selectedVariant?.label || "",
        cartItemKey,
        quantity,
      }];
    });
  };

  const increaseQuantity = (cartItemKey) =>
    setCart((prev) => prev.map((item) =>
      item.cartItemKey === cartItemKey ? { ...item, quantity: item.quantity + 1 } : item
    ));

  const decreaseQuantity = (cartItemKey) =>
    setCart((prev) => prev
      .map((item) => item.cartItemKey === cartItemKey ? { ...item, quantity: item.quantity - 1 } : item)
      .filter((item) => item.quantity > 0));

  const removeFromCart = (cartItemKey) =>
    setCart((prev) => prev.filter((item) => item.cartItemKey !== cartItemKey));

  const clearCart = () => setCart([]);
  const cartCount = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const cartTotal = cart.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 0), 0);

  return (
    <CartContext.Provider value={{
      cart, cartCount, cartTotal, addToCart,
      increaseQuantity, decreaseQuantity, removeFromCart, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
