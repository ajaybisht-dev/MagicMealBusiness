import { APIClient } from "../api_helper";
import * as url from "../url_helper";

const api = new APIClient();

export const getServiceProviderTodayDashboard = (data: any) => api.post(url.getServiceProviderTodayDashboardApi, data);
export const getServiceProviderDetailsByIdApi = (data: any) => api.post(url.getServiceProviderDetailsByidApi, data);
export const updateSpstThree = (data: any) => api.post(url.updateSpstThreeApi, data);