import { APP_CONFIG } from "../lib/config";
import type { Product } from "../types/product";

interface DummyJsonProduct {
  id: number;
  title: string;
  description?: string;
  price: number;
  thumbnail?: string;
  stock?: number;
  unit?: string;
  category?: string;
  tags?: string[];
}

interface DummyJsonProductResponse {
  products?: DummyJsonProduct[];
}

const FORBIDDEN_TERMS = [
  "alcohol",
  "wine",
  "beer",
  "liquor",
  "pork",
  "ham",
  "bacon",
  "sausage",
];

function containsForbiddenTerm(text: string): boolean {
  const normalizedText = text.toLowerCase();

  return FORBIDDEN_TERMS.some((term) => normalizedText.includes(term));
}

function isAllowedProduct(product: DummyJsonProduct): boolean {
  const searchText = [
    product.title ?? "",
    product.category ?? "",
    ...(product.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  return !containsForbiddenTerm(searchText);
}

function mapDummyProductToProduct(product: DummyJsonProduct): Product {
  return {
    id: product.id,
    title: product.title ?? "Untitled Product",
    description: product.description ?? "",
    price: product.price ?? 0,
    bdtPrice: Math.round((product.price ?? 0) * APP_CONFIG.usdToBdt),
    thumbnail: product.thumbnail ?? "",
    stock: product.stock ?? 0,
    unit: product.unit ?? "pc",
    category: product.category ?? "groceries",
    tags: product.tags ?? [],
  };
}

export async function fetchGroceryProducts(): Promise<Product[]> {
  const response = await fetch(APP_CONFIG.dummyJsonGroceryUrl);

  if (!response.ok) {
    throw new Error("Failed to fetch products from DummyJSON");
  }

  const data = (await response.json()) as DummyJsonProductResponse;

  const products = Array.isArray(data.products) ? data.products : [];

  return products.filter(isAllowedProduct).map(mapDummyProductToProduct);
}
