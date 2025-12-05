import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import PrivateRoute from './components/common/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Farms from './pages/farms/Farms';
import FarmDetail from './pages/farms/FarmDetail'; // Add this
import MyFarm from './pages/farms/MyFarm';
import Products from './pages/products/Products';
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
            <Route path="/farms/:id" element={<FarmDetail />} /> {/* Add this */}
            <Route path="/products" element={<Products />} />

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