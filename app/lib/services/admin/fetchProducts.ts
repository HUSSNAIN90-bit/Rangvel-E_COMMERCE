import axios from "axios";

const API_URL = "http://localhost:5000/api/product";
let productsPromise: Promise<any> | null = null;

type fetchProduct = {
  limit: number;
  skip: number;
  search?: string;
  category?: string;
};

export async function fetchProducts({
  limit,
  skip,
  search,
  category,
}: fetchProduct) {
  const params = new URLSearchParams();
  params.append("limit", limit.toString());
  params.append("skip", skip.toString());
  if (search) params.append("search", search);
  if (category) params.append("category", category);

  try {
    const response = await axios.get(
      `${API_URL}/get-all?${params.toString()}`,
      {
        timeout: 5000,
        withCredentials: true, // <-- this is required!
      }
    );
    return response.data;
  } catch (error: any) {
    if (error?.response && error.response.status === 401) {
      if (typeof window !== "undefined") {
        window.location.href = "/admin/auth/login";
      }
    }
    console.error("Fetch Products Error:", error);
    throw error;
  }
}

export async function updateProduct({ id, data }: { id: string; data: any }) {
  const formData = new FormData();

  if (data.name) formData.append("name", data.name);
  if (data.price !== undefined) formData.append("price", data.price);
  if (data.description) formData.append("description", data.description);
  if (data.category) formData.append("category", data.category);
  if (data.brand) formData.append("brand", data.brand);
  if (data.colors) formData.append("colors", JSON.stringify(data.colors));
  if (data.stock) formData.append("stock", JSON.stringify(data.stock));
  if (data.weatherType) formData.append("weatherType", data.weatherType);
  if (data.discount !== undefined) formData.append("discount", data.discount);
  if (data.fabricDetails) {
    formData.append("fabricDetails", JSON.stringify(data.fabricDetails));
  }

  // Append all images (existing URLs as strings, new files as File)
  if (Array.isArray(data.images) && data.images.length > 0) {
    data.images.forEach((img: any) => {
      formData.append("images", img);
    });
  }

  return axios
    .put(API_URL + `/update/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 5000,
      withCredentials: true, // <-- this is required!
    })
    .then((response) => response.data)
    .catch((error: any) => {
      if (error?.response && error.response.status === 401) {
        if (typeof window !== "undefined") {
          window.location.href = "/admin/auth/login";
        }
      }
      console.error(error);
      throw error;
    });
}

export async function deleteProduct(id: string) {
  return axios
    .delete(API_URL + `/${id}`, { timeout: 5000, withCredentials: true })
    .then((response) => response.data)
    .catch((error: any) => {
      if (error?.response && error.response.status === 401) {
        if (typeof window !== "undefined") {
          window.location.href = "/admin/auth/login";
        }
      }
      console.error(error);
      productsPromise = null;
      throw error;
    });
}

export async function createProduct(data: any) {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("price", data.price);
  formData.append("description", data.description);
  formData.append("category", data.category);
  formData.append("brand", data.brand);
  formData.append("colors", JSON.stringify(data.colors));
  formData.append("stock", JSON.stringify(data.stock));
  formData.append("weatherType", data.weatherType);
  formData.append("discount", data.discount);
  formData.append("fabricDetails", JSON.stringify(data.fabricDetails));

  data.images.forEach((img: File) => {
    formData.append("images", img);
  });

  return axios
    .post(API_URL + "/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      withCredentials: true,
    })
    .then((res) => res.data)
    .catch((err: any) => {
      if (err?.response && err.response.status === 401) {
        if (typeof window !== "undefined") {
          window.location.href = "/admin/auth/login";
        }
      }
      console.error(err);
      throw err;
    });
}
