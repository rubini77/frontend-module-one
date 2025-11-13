import { createSlice } from '@reduxjs/toolkit';
import { cartAPI, cartItemsAPI } from '../../services/api';

// Helper functions for user-specific storage - FIXED VERSION
const getUserId = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined') {
      return 'guest';
    }
    const user = JSON.parse(userStr);
    return user && user.id ? user.id : 'guest';
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return 'guest';
  }
};

const getCartKey = (key) => {
  const userId = getUserId();
  return `${userId}_${key}`;
};

// Safe localStorage getter
const getSafeLocalStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    if (item === 'undefined' || item === null) {
      return defaultValue;
    }
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const initialState = {
  items: getSafeLocalStorage(getCartKey('cartItems')) || [],
  totalAmount: parseFloat(localStorage.getItem(getCartKey('cartTotalAmount'))) || 0,
  totalQuantity: parseInt(localStorage.getItem(getCartKey('cartTotalQuantity'))) || 0,
  cartId: localStorage.getItem(getCartKey('cartId')) || null,
  loading: false,
  error: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action) => {
      state.items = action.payload.items || [];
      state.totalAmount = action.payload.totalAmount || 0;
      state.totalQuantity = action.payload.totalQuantity || 0;
      state.cartId = action.payload.cartId || null;
      
      // Save to localStorage with user-specific keys
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      if (state.cartId) {
        localStorage.setItem(getCartKey('cartId'), state.cartId.toString());
      }
    },
    
    addToCart: (state, action) => {
      const product = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          productName: product.productName,
          brandName: product.brandName,
          category: product.category,
          price: product.price,
          specialPrice: product.specialPrice,
          image: product.image,
          quantity: 1
        });
      }
      
      state.totalQuantity += 1;
      state.totalAmount += product.specialPrice || product.price;
      
      // Save to localStorage with user-specific keys
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
    },
    
    removeFromCart: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.id === productId);
      
      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
          state.totalQuantity -= 1;
          state.totalAmount -= existingItem.specialPrice || existingItem.price;
        } else {
          state.items = state.items.filter(item => item.id !== productId);
          state.totalQuantity -= 1;
          state.totalAmount -= existingItem.specialPrice || existingItem.price;
        }
      }
      
      // Save to localStorage with user-specific keys
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
    },
    
    removeItemCompletely: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.id === productId);
      
      if (existingItem) {
        state.totalQuantity -= existingItem.quantity;
        state.totalAmount -= (existingItem.specialPrice || existingItem.price) * existingItem.quantity;
        state.items = state.items.filter(item => item.id !== productId);
      }
      
      // Save to localStorage with user-specific keys
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
    },
    
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
      state.cartId = null;
      
      // Clear user-specific cart from localStorage
      localStorage.removeItem(getCartKey('cartItems'));
      localStorage.removeItem(getCartKey('cartTotalAmount'));
      localStorage.removeItem(getCartKey('cartTotalQuantity'));
      localStorage.removeItem(getCartKey('cartId'));
    },
    
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setError: (state, action) => {
      state.error = action.payload;
    },
    
    setCartId: (state, action) => {
      state.cartId = action.payload;
      localStorage.setItem(getCartKey('cartId'), action.payload.toString());
    },
    
    // Switch cart when user changes - FIXED VERSION
    switchUserCart: (state) => {
      try {
        const items = getSafeLocalStorage(getCartKey('cartItems')) || [];
        const totalAmount = parseFloat(localStorage.getItem(getCartKey('cartTotalAmount'))) || 0;
        const totalQuantity = parseInt(localStorage.getItem(getCartKey('cartTotalQuantity'))) || 0;
        const cartId = localStorage.getItem(getCartKey('cartId')) || null;
        
        state.items = items;
        state.totalAmount = totalAmount;
        state.totalQuantity = totalQuantity;
        state.cartId = cartId;
      } catch (error) {
        console.error('Error switching user cart:', error);
        // Reset to default state if there's an error
        state.items = [];
        state.totalAmount = 0;
        state.totalQuantity = 0;
        state.cartId = null;
      }
    }
  },
});

export const { 
  setCartItems,
  addToCart, 
  removeFromCart, 
  removeItemCompletely, 
  clearCart,
  setLoading,
  setError,
  setCartId,
  switchUserCart
} = cartSlice.actions;

// Async thunks for backend integration - ADD THESE
export const loadCartFromBackend = () => async (dispatch, getState) => {
  const { auth } = getState();
  
  if (!auth.isAuthenticated || !auth.user) {
    return; // Don't load for guest users
  }
  
  try {
    dispatch(setLoading(true));
    
    // For now, we'll just sync the local cart
    // You can implement actual backend loading later
    console.log('Loading cart from backend for user:', auth.user.id);
    
    // This is a placeholder - implement your actual backend cart loading
    // const backendCart = await cartAPI.getCartByUserId(auth.user.id);
    
    dispatch(setLoading(false));
  } catch (error) {
    console.error('Failed to load cart from backend:', error);
    dispatch(setError('Failed to load cart from server'));
    dispatch(setLoading(false));
  }
};

export const addToCartWithSync = (product) => async (dispatch, getState) => {
  const { auth } = getState();
  
  // Add to local cart first
  dispatch(addToCart(product));
  
  // If user is authenticated, you can sync with backend here
  if (auth.isAuthenticated && auth.user) {
    console.log('Syncing cart with backend for user:', auth.user.id);
    // Implement your backend sync logic here
  }
};

export const removeFromCartWithSync = (productId) => async (dispatch, getState) => {
  const { auth } = getState();
  
  dispatch(removeFromCart(productId));
  
  if (auth.isAuthenticated && auth.user) {
    console.log('Syncing cart removal with backend for user:', auth.user.id);
    // Implement your backend sync logic here
  }
};

export default cartSlice.reducer;
