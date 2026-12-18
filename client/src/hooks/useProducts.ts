import { useQuery } from "@tanstack/react-query";
import { fetchGroceryProducts } from "../services/productService";

export function useProducts() {
  return useQuery({
    queryKey: ["products", "groceries"],
    queryFn: fetchGroceryProducts,
    staleTime: 10 * 60 * 1000, // The product list will stay cached for 10 minutes
  });
}
