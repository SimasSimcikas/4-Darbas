import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

type User = {
  id?: string;
  email: string;
  role?: string;
};

type AuthState = {
  token: string | null;
  user: User | null;

  hydrate: () => Promise<void>;
  setAuth: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,

  hydrate: async () => {
    const token = await AsyncStorage.getItem("token");
    const userRaw = await AsyncStorage.getItem("user");
    set({
      token: token ?? null,
      user: userRaw ? JSON.parse(userRaw) : null,
    });
  },

  setAuth: async (token, user) => {
    await AsyncStorage.setItem("token", token);
    await AsyncStorage.setItem("user", JSON.stringify(user));
    set({ token, user });
  },

  logout: async () => {
    await AsyncStorage.multiRemove(["token", "user"]);
    set({ token: null, user: null });
  },
}));
