import { createSlice } from '@reduxjs/toolkit';
const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
};
const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    createOrder: (state, action) => {
      state.orders.push(action.payload);
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    updateOrderStatus: (state, action) => {
      const { orderId, status } = action.payload;
      const order = state.orders.find(order => order.id === orderId);
      if (order) {
        order.status = status;
      }
    },
  },
});
export const { createOrder, setCurrentOrder, updateOrderStatus } = ordersSlice.actions;
export default ordersSlice.reducer;