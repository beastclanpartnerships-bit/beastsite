"use client";

import { useSyncExternalStore } from "react";
import { getCartSnapshot, getServerCartSnapshot, subscribeCart } from "@/lib/cart/store";

export function useCart() {
  return useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
}
