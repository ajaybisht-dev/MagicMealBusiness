import { combineReducers } from "@reduxjs/toolkit";
import ventorAndMealSlice from "./Slices/ventorAndMealSlice";
import logoutSlice from "./Slices/logoutSlice";
import userProfileSlice from "./Slices/userProfileSlice";
import loginSlice from "./Slices/loginSlice";

const rootReducers = combineReducers({
    ventorAndMealSlice: ventorAndMealSlice,
    logoutSlice : logoutSlice,
    userProfileSlice: userProfileSlice,
    loginSlice: loginSlice
});

const appReducer = (state: any, action: any) => {
    if (action.type === "UserData/account_delete") {
        state = {};
    }
    return rootReducers(state, action);
};

export type RootState = ReturnType<typeof rootReducers>;
export default appReducer;
