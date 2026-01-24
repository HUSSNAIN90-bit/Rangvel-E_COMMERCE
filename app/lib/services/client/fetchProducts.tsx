import axios from "axios";

const API_URL = "http://localhost:5000/api/product";
let productsPromise: Promise<any> | null = null;

type fetchProduct = {
  limit: number;
  skip: number;
  search?: string;
  category?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: string;
  tag?: string;
};

export async function fetchProducts({
  limit,
  skip,
  search,
  category,
  minPrice,
  maxPrice,
  sort,
  tag,
}: fetchProduct) {
  const params = new URLSearchParams();
  params.append("limit", limit.toString());
  params.append("skip", skip.toString());
  if (search) params.append("search", search);
  if (category) params.append("category", category);
  if (typeof minPrice === "number") params.append("minPrice", String(minPrice));
  if (typeof maxPrice === "number") params.append("maxPrice", String(maxPrice));
  if (sort) params.append("sort", sort);
  if (tag) params.append("tag", tag);

  try {
    const response = await axios.get(`${API_URL}/get?${params.toString()}`, {
      timeout: 5000,
      withCredentials: true, 
    });
    return response.data;
  } catch (error: any) {
    if (
      error?.response &&
      error.response.status === 401
    ) {
      if (typeof window !== "undefined") {
        window.location.href = "/admin/auth/login";
      }
    }
    console.error("Fetch Products Error:", error);
    throw error;
  }
}

export async function getProductById(id: string) {
const res = await axios.get(`${API_URL}/get/${id}`, {
  timeout: 5000,
  withCredentials: true, // <-- this is required!
});
  if (res.status === 200) {
    return res.data;
  } else {
    throw new Error(`Product with ID ${id} not found`);
  }
}