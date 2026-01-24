
import axios from "axios";

const API_URL = "http://localhost:5000/api/auth/admin";
type FetchAdminLoginParams = {
  data: {
    username: string;
    password: string;
  };
};

export const adminLogin = async ({data}:FetchAdminLoginParams) => {
  try {
    const res = await axios.post(API_URL + "/login", data, {
      timeout: 5000,
      withCredentials: true, // <-- this is required!
    });
    return res.data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const isAdminLogin = async () => {
  try {
    const res = await axios.post(
      API_URL + "/verify-token",
      {},
      {
        timeout: 5000,
        withCredentials: true,
      }
    );
    if (res.data.isAdmin === true) {
      window.location.href = "/admin";
      throw new Error("Already logedin");
    }
    return res.data;
  } catch (err) {
    throw err;
  }
};

export const logoutAdmin = async () => {
  try {
    const res = await axios.post(
      API_URL + "/logout",
      {},
      {
        timeout: 5000,
        withCredentials: true, // <-- this is required!
      }
    );
    return res;
  } catch (err) {
    console.error(err);
    throw err;
  }
}


export const getAdminDashoard = async () => {
  try {
    const res = await axios.get(API_URL + "/dashboard", {
      timeout: 5000,
      withCredentials: true, // <-- this is required!
    });
    return res.data;
  } catch (err) {
    console.error(err);
    throw err;
  }
}