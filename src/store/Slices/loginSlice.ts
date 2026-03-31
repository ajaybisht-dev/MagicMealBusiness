import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    loginData: null,
    inventoryData: null
};

const loginSlice = createSlice({
    name: "Login",
    initialState,
    reducers: {
        setLoginData: (state, action) => {
            state.loginData = action.payload;
        },
        setInventoryData: (state, action) => {
            state.inventoryData = action.payload;
        }
    },
});

export const { setLoginData, setInventoryData } = loginSlice.actions;
export default loginSlice.reducer;