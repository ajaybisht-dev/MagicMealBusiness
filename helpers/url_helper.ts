const apistartWith = 'v1';
export const POST_token = "/tokens";


// Service Provider Registration 
export const spRegistrationStep1Api = "/serviceprovider/insertupdatespsto";
export const spVerifyApi = "/serviceprovider/verifiyspcode";
export const spRegistrationStep2Api = "/serviceprovider/insertupdatespstto";
export const spRegistrationStep3Api = "/serviceprovider/insertupdatespstthree";
export const spRegistrationStep4Api = "/serviceprovider/insertupdatespstfour";
export const spAddBankStep5Api = "/serviceprovider/insertupdateserviceproviderbank";
export const confirmEmailOtpApi = "/users/confirmemailuserotp";
export const resendOtpApi = "/serviceprovider/resendspcode";
export const resendOtpForgotPasswordApi = "/users/resendemailspsmsotp";
export const resetPasswordApi = "/users/reset-sp-password";  
export const getUserTotalSavingsApi = "/users/getusertotalsavings";
export const getallverifiedratingbyuseridApi = "/users/getallverifiedratingbyuserid";
export const GetVendorWiseSavingApi = "/users/getvendorwisesaving";
export const GetCategoryWiseSavingApi = "/users/getcategorywisesaving";

// User Login
export const userLoginApi = "/tokens/getspusertoken";
export const userForgotPasswordApi = "/users/forgot-password-sp"

// User Profile
export const getUserProfileApi = "/personal/profile";
export const setUserProfileApi = "/serviceprovider/updatespsto";
export const changePasswordApi = "/personal/change-sp-password" 

//personal user
export const insertUpdateUserLocationApi = "/users/insertupdateuserpreference";
export const updateUserNotificationApi = "/personal/updateusernotification";

// master api
export const getVendorandMealTypesApi = "/master/getvendorandmealtypes";

// order api 
export const getTodayOrderBySPIdApi = "/order/gettodaysorderlistbyspid"; 
export const getOrderSummaryByServiceProviderApi = "/order/getordersummarybyserviceprovider";
export const updateOrderItemstatusApi = "/order/updateorderitemstatus";
export const getorderbyordernspidApi = "/order/getorderbyordernspid";

// service provider App Api

export const getServiceProviderTodayDashboardApi = "/serviceprovider/getserviceprovidertodaydashboard"; 
export const getServiceProviderDetailsByidApi = "/serviceprovider/getserviceproviderdetailsbyid";   
export const updateSpstThreeApi = "/serviceprovider/updatespstthree";
export const DeactivateUserAccountApi = "/serviceprovider/deactivatespuser";
export const SearchServiceProviderApi = "/serviceprovider/search"; 

// surprise box
export const bulkInsertUpdateboxApi = "/surprisebox/bulkinsertupdatebox";
export const ServiceProviderSurpriseBoxesApi = "/surprisebox/getserviceprovidersurpriseboxes";  
export const deleteSurpriseBoxApi = "/surprisebox/deletesurprisebox"; 

// settlement

export const getspsettleunsettlesummaryApi = "settlement/getspsettleunsettlesummary"
export const getspsettleordersummaryApi = "settlement/getspsettleordersummary"
export const getsettlementorderbybatchndateApi = "settlement/getsettlementorderbybatchndate"

//personal 
export const updateDeviceTokenApi = "/personal/updatedevicetoken";