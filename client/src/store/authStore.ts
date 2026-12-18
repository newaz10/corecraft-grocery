import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthUser, DeliveryProfile } from "../types/auth";

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  deliveryProfile: DeliveryProfile;
  setSession: (user: AuthUser, accessToken: string) => void;
  saveDeliveryProfile: (profile: DeliveryProfile) => void;
  logout: () => void;
}

const EMPTY_PROFILE: DeliveryProfile = {
  name: "",
  phone: "",
  address: "",
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      deliveryProfile: EMPTY_PROFILE,

      setSession: (user, accessToken) => {
        set((state) => ({
          user,
          accessToken,
          deliveryProfile: {
            name: user.displayName,
            phone: state.deliveryProfile.phone,
            address: state.deliveryProfile.address,
          },
        }));
      },

      saveDeliveryProfile: (profile) => {
        set({
          deliveryProfile: {
            name: profile.name.trim(),
            phone: profile.phone.trim(),
            address: profile.address.trim(),
          },
        });
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
        });
      },
    }),
    {
      name: "corecraft-grocery-auth",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        deliveryProfile: state.deliveryProfile,
      }),
      migrate: () => ({
        user: null,
        accessToken: null,
        deliveryProfile: EMPTY_PROFILE,
      }),
    },
  ),
);
