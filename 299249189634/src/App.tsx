import { Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import InventoryIn from "@/pages/InventoryIn";
import InventoryOut from "@/pages/InventoryOut";
import Products from "@/pages/Products";
import Notifications from "@/pages/Notifications";
import { useContext } from "react";
import { AuthContext } from '@/contexts/authContext';

// 受保护的路由组件
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useContext(AuthContext);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/inventory-in" element={
        <ProtectedRoute>
          <InventoryIn />
        </ProtectedRoute>
      } />
      <Route path="/inventory-out" element={
        <ProtectedRoute>
          <InventoryOut />
        </ProtectedRoute>
      } />
      <Route path="/products" element={
        <ProtectedRoute>
          <Products />
        </ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute>
          <Notifications />
        </ProtectedRoute>
      } />
    </Routes>
  );
}
