import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosHeaders,
} from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config";

axios.defaults.baseURL = config.API_URL;
axios.defaults.headers.post["Content-Type"] = "application/json";
axios.defaults.headers.common["tenant"] = "root";

let sourceRequest: Record<string, { abort: () => void }> = {};

axios.interceptors.request.use(
  async (
    reqConfig: InternalAxiosRequestConfig
  ): Promise<InternalAxiosRequestConfig> => {
    try {
      const tokenValue = await AsyncStorage.getItem("userData");
      const token = tokenValue ? JSON.parse(tokenValue) : null;

      const headers = new AxiosHeaders(reqConfig.headers || {});
      if (token?.token) {
        headers.set("Authorization", `Bearer ${token.token}`);
      }
      reqConfig.headers = headers;
      if (reqConfig.url) {
        const controller = new AbortController();
        reqConfig.signal = controller.signal;

        const requestKey =
          reqConfig.url +
          JSON.stringify(reqConfig.params || {}) +
          JSON.stringify(reqConfig.data || {});

        sourceRequest[requestKey] = {
          abort: controller.abort.bind(controller),
        };
      }

      return reqConfig;
    } catch (error) {
      console.error("Request interceptor error:", error);
      return reqConfig;
    }
  },
  (error: AxiosError) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response: AxiosResponse) => (response.data ? response.data : response),
  (error: AxiosError) => {
    let message = "Something went wrong.";

    if (error.response) {
      switch (error.response.status) {
        case 401:
          message = "Unauthorized — please login again.";
          break;
        case 404:
          message = "Resource not found.";
          break;
        case 500:
          message = "Internal Server Error.";
          break;
        default:
          message = error.message || "Unexpected error occurred.";
      }
    } else if (error.message) {
      message = error.message;
    }

    return Promise.reject(message);
  }
);

export const setAuthorization = (token: string): void => {
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};

export class APIClient {
  get<T = any>(url: string, params?: AxiosRequestConfig): Promise<T> {
    return axios.get<T>(url, params).then((res) => res as T);
  }

  post<T = any>(url: string, data?: any): Promise<T> {
    return axios.post<T>(url, data).then((res) => res as T);
  }

  create<T = any>(url: string, data?: any): Promise<T> {
    return axios.post<T>(url, data).then((res) => res as T);
  }

  update<T = any>(url: string, data?: any): Promise<T> {
    return axios.put<T>(url, data).then((res) => res as T);
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return axios.delete<T>(url, config).then((res) => res as T);
  }
}

export const getLoggedinUser = async (): Promise<any | null> => {
  const user = await AsyncStorage.getItem("userData");
  return user ? JSON.parse(user) : null;
};