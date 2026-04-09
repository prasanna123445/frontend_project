import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CourseCatalog from './pages/CourseCatalog';
import ScheduleBuilder from './pages/ScheduleBuilder';
import AdminDashboard from './pages/AdminDashboard';
import { LogOut, BookOpen, User, BookMarked, Calendar } from 'lucide-react';

const PrivateRoute = ({ children, roleRequired }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  if (roleRequired && user.role !== roleRequired) return <Navigate to="/" />;
  return children;
};

const Navigation = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  return (
    <nav className="flex justify-between items-center px-8 py-4 bg-darkSecondary/80 backdrop-blur-md border-b border-white/10 rounded-b-2xl mb-8 shadow-lg">
      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          <BookOpen className="text-primary" size={28} />
          CourseHub
        </Link>
        
        {user.role === 'STUDENT' && (
          <div className="hidden md:flex gap-4 ml-8">
            <Link to="/student" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2"><User size={18}/> Dashboard</Link>
            <Link to="/student/catalog" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2"><BookMarked size={18}/> Course Catalog</Link>
            <Link to="/student/schedule" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-2"><Calendar size={18}/> Schedule Builder</Link>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-slate-400 hidden sm:inline">Hello, <span className="text-slate-200 font-medium">{user.username}</span></span>
        <button onClick={logout} className="btn bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-3 py-1.5 text-sm">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="max-w-7xl mx-auto px-4 pb-12">
      <Navigation />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
        
        <Route path="/student" element={<PrivateRoute roleRequired="STUDENT"><StudentDashboard /></PrivateRoute>} />
        <Route path="/student/catalog" element={<PrivateRoute roleRequired="STUDENT"><CourseCatalog /></PrivateRoute>} />
        <Route path="/student/schedule" element={<PrivateRoute roleRequired="STUDENT"><ScheduleBuilder /></PrivateRoute>} />
        
        <Route path="/admin" element={<PrivateRoute roleRequired="ADMIN"><AdminDashboard /></PrivateRoute>} />

        <Route path="/" element={
          user ? (user.role === 'ADMIN' ? <Navigate to="/admin" /> : <Navigate to="/student" />) : <Navigate to="/login" />
        } />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
