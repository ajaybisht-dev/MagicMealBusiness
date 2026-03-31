import { APIClient } from "../api_helper";
import * as url from "../url_helper";

const api = new APIClient();

export const getSpSettleUnsettleSummary = (data: any) => api.post(url.getspsettleunsettlesummaryApi, data);
export const getSpSettleOrderSummary = (data: any) => api.post(url.getspsettleordersummaryApi, data);
export const getSettlementOIrderbyBatchnDate = (data: any) => api.post(url.getsettlementorderbybatchndateApi, data);