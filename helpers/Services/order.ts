import { APIClient } from "../api_helper";
import * as url from "../url_helper";

const api = new APIClient();

export const getTodayOrderBySPId = (data: any) => api.post(url.getTodayOrderBySPIdApi, data);
export const getOrderSummaryByServiceProvider = (data: any) => api.post(url.getOrderSummaryByServiceProviderApi, data);
export const updateOrderItemstatus = (data: any) => api.post(url.updateOrderItemstatusApi, data);
export const getOrderByOrdernSpidApi = (data: any) => api.post(url.getorderbyordernspidApi, data);