import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/common/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Farms from './pages/farms/Farms';
import FarmDetail from './pages/farms/FarmDetail';
import MyFarm from './pages/farms/MyFarm';
import CreateFarm from './pages/farms/CreateFarm';
import EditFarm from './pages/farms/EditFarm';
import Products from './pages/products/Products';
import ProductDetail from './pages/products/ProductDetail';
import MyProducts from './pages/products/MyProducts'; // Add this
import AddProduct from './pages/products/AddProduct';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/farms" element={<Farms />} />
            <Route path="/farms/:id" element={<FarmDetail />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />

            {/* Protected Routes - Farmer Only */}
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

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;