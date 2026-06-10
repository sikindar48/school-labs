import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { LoginPage } from '@/pages/LoginPage';
import { StudentDashboard } from '@/pages/StudentDashboard';
import {
  Pendulum,
  Projectile,
  AcidBase,
  QuadraticEquations,
  OhmsLaw,
  ChemicalReactions,
  Trigonometry,
  OpticsBench,
  ElectromagneticInduction,
  RippleTank,
  Electrolysis,
  GasLaws,
  KineticsEquilibrium,
  StatisticsSandbox,
  RiemannCalculus,
  ConicSections,
} from '@/components/simulations';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Experiment Wrapper with navigation
function ExperimentPage({ component: Component }: { component: React.ComponentType }) {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">VLab</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <button
              onClick={() => {
                logout();
                window.location.href = '/login';
              }}
              className="px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Component />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        {/* Experiment Routes */}
        <Route
          path="/experiment/pend-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={Pendulum} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/proj-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={Projectile} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/acid-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={AcidBase} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/quad-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={QuadraticEquations} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/ohms-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={OhmsLaw} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/chem-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={ChemicalReactions} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/trig-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={Trigonometry} />
            </ProtectedRoute>
          }
        />

        {/* New 9 simulations */}
        <Route
          path="/experiment/optics-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={OpticsBench} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/emi-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={ElectromagneticInduction} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/ripple-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={RippleTank} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/electrol-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={Electrolysis} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/gas-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={GasLaws} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/kinetics-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={KineticsEquilibrium} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/stats-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={StatisticsSandbox} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/riemann-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={RiemannCalculus} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/experiment/conics-001"
          element={
            <ProtectedRoute>
              <ExperimentPage component={ConicSections} />
            </ProtectedRoute>
          }
        />

        {/* Default Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
