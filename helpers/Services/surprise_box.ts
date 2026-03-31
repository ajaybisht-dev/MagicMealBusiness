import { APIClient } from "../api_helper";
import * as url from "../url_helper";

const api = new APIClient();

export const bulkInsertUpdatebox = (data: any) => api.post(url.bulkInsertUpdateboxApi, data);
export const ServiceProviderSurpriseBoxes = (data: any) => api.post(url.ServiceProviderSurpriseBoxesApi, data);
export const deleteSurpriseBox = (data: any) => api.post(url.deleteSurpriseBoxApi, data);