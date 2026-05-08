import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import CardDetailPage from './pages/CardDetailPage';
import DeckBuilderPage from './pages/DeckBuilderPage';
import AuthPage from './pages/AuthPage';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useSyncStore } from './hooks/useSyncStore';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center font-mono text-primary">LOADING VAULT...</div>;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

function AppContent() {
  useSyncStore();
  return <AppLayout />;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppContent />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'card/:id', element: <CardDetailPage /> },
      { path: 'login', element: <AuthPage mode="login" /> },
      { path: 'signup', element: <AuthPage mode="signup" /> },
      { 
        path: 'decks', 
        element: (
          <ProtectedRoute>
            <DeckBuilderPage />
          </ProtectedRoute>
        ) 
      },
      { 
        path: 'favorites', 
        element: (
          <ProtectedRoute>
            <SearchPage isFavoritesView />
          </ProtectedRoute>
        ) 
      },
      { path: '*', element: <Navigate to="/" /> },
    ]
  }
]);

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;

