import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
    connectionToken: string | null;
}

const initialState: AuthState = {
    connectionToken: null,
};

const stripeSlice = createSlice({
    name: 'stripe',
    initialState,
    reducers: {
        setStripeToken: (state, action: PayloadAction<string>) => {
            console.log('action payload', action.payload);
            state.connectionToken = action.payload;
        },
        clearTokens: state => {
            state.connectionToken = null;
        },
    },
});

export const { setStripeToken, clearTokens } = stripeSlice.actions;
export default stripeSlice.reducer;
