import axios from "axios";

const API_URL = "http://localhost:5000/api/order";

type FetchOrderParams = {
  limit: number;
  skip: number;
  search?: string;
  status?: string;
};

export async function fetchOrders({
  limit,
  skip,
  search,
  status,
}: FetchOrderParams) {
  const params = new URLSearchParams();
  params.append("limit", limit.toString());
  params.append("skip", skip.toString());
  if (search) params.append("search", search);
  if (status) params.append("status", status);

  try {
    const response = await axios.get(`${API_URL}/getAll?${params.toString()}`, {
      timeout: 5000,
      withCredentials: true, // <-- this is required!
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
    console.error("Fetch Orders Error:", error);
    throw error;
  }
}

export async function updateOrder(data: object, id: string) {
  return axios
    .put(`${API_URL}/${id}/status`, data, {
      timeout: 5000,
      withCredentials: true,
    })
    .then((response) => response.data)
    .catch((error: any) => {
      if (
        error?.response &&
        error.response.status === 401
      ) {
        if (typeof window !== "undefined") {
          window.location.href = "/admin/auth/login";
        }
      }
      console.error(error);
      throw error;
    });
}
