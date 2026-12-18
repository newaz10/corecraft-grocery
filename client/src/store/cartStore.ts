import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Product } from "../types/product";

export interface CartItem {
  id: number;
  title: string;
  bdtPrice: number;
  thumbnail: string;
  unit: string;
  quantity: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  increaseQuantity: (productId: number) => void;
  decreaseQuantity: (productId: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        if (product.stock <= 0) {
          return;
        }

        const existingItem = get().items.find((item) => item.id === product.id);

        if (existingItem) {
          if (existingItem.quantity >= product.stock) {
            return;
          }

          set({
            items: get().items.map((item) =>
              item.id === product.id
                ? {
                    ...item,
                    quantity: item.quantity + 1,
                  }
                : item,
            ),
          });

          return;
        }

        const newCartItem: CartItem = {
          id: product.id,
          title: product.title,
          bdtPrice: product.bdtPrice,
          thumbnail: product.thumbnail,
          unit: product.unit,
          quantity: 1,
          stock: product.stock,
        };

        set({
          items: [...get().items, newCartItem],
        });
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.id !== productId),
        });
      },

      increaseQuantity: (productId) => {
        const item = get().items.find((item) => item.id === productId);

        if (!item) {
          return;
        }

        if (item.quantity >= item.stock) {
          return;
        }

        set({
          items: get().items.map((existingItem) =>
            existingItem.id === productId
              ? {
                  ...existingItem,
                  quantity: existingItem.quantity + 1,
                }
              : existingItem,
          ),
        });
      },

      decreaseQuantity: (productId) => {
        const item = get().items.find((item) => item.id === productId);

        if (!item) {
          return;
        }

        if (item.quantity <= 1) {
          set({
            items: get().items.filter((item) => item.id !== productId),
          });

          return;
        }

        set({
          items: get().items.map((existingItem) =>
            existingItem.id === productId
              ? {
                  ...existingItem,
                  quantity: existingItem.quantity - 1,
                }
              : existingItem,
          ),
        });
      },

      clearCart: () => {
        set({
          items: [],
        });
      },
    }),
    {
      name: "corecraft-grocery-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
