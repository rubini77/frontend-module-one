import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from './redux/store';
import 'bootstrap/dist/css/bootstrap.min.css';
// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastNotification from './components/ToastNotification';
// Pages
import Home from './pages/Home';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import OrdersTracking from './pages/OrdersTracking';
import Products from './pages/Products';
import About from './pages/About';
// Admin Pages
import AdminHome from './pages/admin/AdminHome';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
// Cart actions
import { switchUserCart } from './redux/slices/cartSlice';

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin } = useSelector(state => state.auth);
  
  console.log('🛡️ ProtectedRoute Check:', {
    isAuthenticated,
    isAdmin,
    requireAdmin
  });

  if (!isAuthenticated) {
    console.log('🚫 Not authenticated - redirecting to /signin');
    return <Navigate to="/signin" />;
  }
  
  if (requireAdmin && !isAdmin) {
    console.log('🚫 Not admin - redirecting to /');
    return <Navigate to="/" />;
  }
  
  console.log('✅ Access granted');
  return children;
};

// Cart switching component
const CartSwitchHandler = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);

  useEffect(() => {
    console.log('🔄 CartSwitchHandler - Auth state changed:', { isAuthenticated, user: user?.username });
    
    // Switch to user-specific cart when auth state changes
    dispatch(switchUserCart());
    
    // Comment out backend loading for now to simplify debugging
    // if (isAuthenticated && user) {
    //   console.log('📥 Loading cart from backend for user:', user.username);
    //   dispatch(loadCartFromBackend());
    // }
  }, [isAuthenticated, user, dispatch]);

  return null;
};

function AppContent() {
  const { isAuthenticated, isAdmin, user } = useSelector(state => state.auth);
  
  useEffect(() => {
    console.log('🏠 AppContent - Current auth state:', {
      isAuthenticated,
      isAdmin,
      user: user?.username,
      userRoles: user?.roles
    });
  }, [isAuthenticated, isAdmin, user]);

  return (
    <div className="App">
      <CartSwitchHandler />
      <Navbar />
      <main>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/orders" element={<OrdersTracking />} />
          <Route path="/products" element={<Products />} />
          <Route path="/about" element={<About />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <AdminHome />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      <ToastNotification />
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
}

export default App;