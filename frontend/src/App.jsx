import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/common/PrivateRoute';
import LoadingSpinner from './components/common/LoadingSpinner';

// Eager load critical routes (Home, Login, Register, About)
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import About from './pages/About';

// Lazy load all other routes with code splitting
const Farms = lazy(() => import('./pages/farms/Farms'));
const FarmDetail = lazy(() => import('./pages/farms/FarmDetail'));
const MyFarm = lazy(() => import('./pages/farms/MyFarm'));
const CreateFarm = lazy(() => import('./pages/farms/CreateFarm'));
const EditFarm = lazy(() => import('./pages/farms/EditFarm'));

const Products = lazy(() => import('./pages/products/Products'));
const ProductDetail = lazy(() => import('./pages/products/ProductDetail'));
const MyProducts = lazy(() => import('./pages/products/MyProducts'));
const AddProduct = lazy(() => import('./pages/products/AddProduct'));
const EditProduct = lazy(() => import('./pages/products/EditProduct'));

const SearchResults = lazy(() => import('./pages/search/SearchResults'));

const Cart = lazy(() => import('./pages/cart/Cart'));
const Checkout = lazy(() => import('./pages/checkout/Checkout'));

const Orders = lazy(() => import('./pages/orders/Orders'));
const OrderDetail = lazy(() => import('./pages/orders/OrderDetail'));
const OrderConfirmation = lazy(() => import('./pages/orders/OrderConfirmation'));
const FarmOrders = lazy(() => import('./pages/orders/FarmOrders'));

const Payment = lazy(() => import('./pages/payment/Payment'));
const PaymentSuccess = lazy(() => import('./pages/payment/PaymentSuccess'));

const Notifications = lazy(() => import('./pages/notifications/Notifications'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminFarms = lazy(() => import('./pages/admin/AdminFarms'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));

const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <CartProvider>
          <Router>
            <Layout>
              <Suspense fallback={<LoadingSpinner fullScreen message="Loading page..." />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/farms" element={<Farms />} />
                  <Route path="/farms/:id" element={<FarmDetail />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  <Route path="/search" element={<SearchResults />} />

              {/* Protected Routes - Customer Only */}
              <Route
                path="/cart"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <Cart />
                  </PrivateRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <Checkout />
                  </PrivateRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <Orders />
                  </PrivateRoute>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <OrderDetail />
                  </PrivateRoute>
                }
              />
              <Route
                path="/orders/:id/confirmation"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <OrderConfirmation />
                  </PrivateRoute>
                }
              />
              <Route
                path="/payment/:orderId"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <Payment />
                  </PrivateRoute>
                }
              />
              <Route
                path="/payment/success/:orderId"
                element={
                  <PrivateRoute roles={['customer', 'admin']}>
                    <PaymentSuccess />
                  </PrivateRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <PrivateRoute>
                    <Notifications />
                  </PrivateRoute>
                }
              />

              {/* Protected Routes - Farmer Only */}
              <Route
                path="/farm-orders"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <FarmOrders />
                  </PrivateRoute>
                }
              />
              <Route
                path="/my-farm"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <MyFarm />
                  </PrivateRoute>
                }
              />
              <Route
                path="/farms/create"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <CreateFarm />
                  </PrivateRoute>
                }
              />
              <Route
                path="/farms/edit/:id"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <EditFarm />
                  </PrivateRoute>
                }
              />
              <Route
                path="/my-products"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <MyProducts />
                  </PrivateRoute>
                }
              />
              <Route
                path="/products/add"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <AddProduct />
                  </PrivateRoute>
                }
              />
              <Route
                path="/products/edit/:id"
                element={
                  <PrivateRoute roles={['farmer', 'admin']}>
                    <EditProduct />
                  </PrivateRoute>
                }
              />

              {/* Protected Routes - Admin Only */}
              <Route
                path="/admin"
                element={
                  <PrivateRoute roles={['admin']}>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <PrivateRoute roles={['admin']}>
                    <AdminUsers />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/farms"
                element={
                  <PrivateRoute roles={['admin']}>
                    <AdminFarms />
                  </PrivateRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <PrivateRoute roles={['admin']}>
                    <AdminProducts />
                  </PrivateRoute>
                }
              />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </Layout>
          </Router>
        </CartProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;