import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import Ventas from './pages/Ventas';
import Compras from './pages/Compras';
import Reportes from './pages/Reportes';
import './styles/layout.css';
import './styles/pages.css';

import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

function ProtectedPage({ children, roles }) {
  return (
    <ProtectedRoute roles={roles}>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/dashboard" element={<ProtectedPage roles={['admin', 'gerente']}><Dashboard /></ProtectedPage>} />
        <Route path="/productos" element={<ProtectedPage roles={['admin', 'vendedor', 'bodeguero', 'gerente']}><Productos /></ProtectedPage>} />
        <Route path="/ventas" element={<ProtectedPage roles={['admin', 'vendedor']}><Ventas /></ProtectedPage>} />
        <Route
          path="/compras"
          element={
            <ProtectedRoute roles={['admin', 'bodeguero']}>
              <AppLayout>
                <Compras />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/reportes" element={<ProtectedPage roles={['admin', 'auditor', 'gerente']}><Reportes /></ProtectedPage>} />
      </Routes>
    </BrowserRouter>
  );
}
