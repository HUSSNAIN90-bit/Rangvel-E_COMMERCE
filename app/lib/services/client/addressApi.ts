import axios from "axios";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || "http://localhost:5000") +
  "/api/auth";

const withCreds = { withCredentials: true };

export interface Address {
  id: string;
  type: "home" | "office" | "other";
  title: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

export interface AddressPayload {
  type?: "home" | "office" | "other";
  title: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  phone: string;
  isDefault?: boolean;
}

export const getAddresses = async (): Promise<Address[]> => {
  const res = await axios.get<{ addresses: Address[] }>(
    `${API_BASE}/addresses`,
    withCreds
  );
  return res.data.addresses || [];
};

export const addAddress = async (payload: AddressPayload): Promise<Address> => {
  const res = await axios.post<{ address: Address }>(
    `${API_BASE}/addresses`,
    payload,
    { ...withCreds, headers: { "Content-Type": "application/json" } }
  );
  return res.data.address;
};

export const updateAddress = async (
  id: string,
  payload: Partial<AddressPayload>
): Promise<Address> => {
  const res = await axios.put<{ address: Address }>(
    `${API_BASE}/addresses/${id}`,
    payload,
    { ...withCreds, headers: { "Content-Type": "application/json" } }
  );
  return res.data.address;
};

export const deleteAddress = async (id: string): Promise<void> => {
  await axios.delete(`${API_BASE}/addresses/${id}`, withCreds);
};

export const setDefaultAddress = async (id: string): Promise<void> => {
  await axios.patch(`${API_BASE}/addresses/${id}/default`, {}, withCreds);
};
