import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api/"
});

/* CUSTOMERS */

export const getCustomers = () => API.get("customers/");
export const createCustomer = (data:any) => API.post("customers/", data);
export const updateCustomer = (id:number,data:any) => API.put(`customers/${id}/`,data);
export const deleteCustomer = (id:number) => API.delete(`customers/${id}/`);

/* PRODUCTS */

export const getProducts = () => API.get("products/");
export const createProduct = (data:any) => API.post("products/", data);
export const updateProduct = (id:number,data:any) => API.put(`products/${id}/`,data);
export const deleteProduct = (id:number) => API.delete(`products/${id}/`);

/* ORDERS */

export const getOrders = () => API.get("orders/");
export const createOrder = (data:any) => API.post("orders/", data);