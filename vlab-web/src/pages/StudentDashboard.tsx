import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';
import type { Subject } from '@/types';

const EXPERIMENTS_BY_SUBJECT = {
  physics: [
    { id: 'pend-001', title: 'Simple Pendulum', description: 'Explore oscillatory motion and time period', icon: '⏱️' },
    { id: 'proj-001', title: 'Projectile Motion', description: 'Study motion under gravity', icon: '🚀' },
    { id: 'ohms-001', title: "Ohm's Law", description: 'Study voltage, resistance, and current', icon: '⚡' },
    { id: 'optics-001', title: 'Optics Lab: Reflection/Refraction', description: 'Study mirrors, lenses, critical angles and ray tracing', icon: '🔍' },
    { id: 'emi-001', title: 'Electromagnetic Induction', description: 'Faradays law, magnetic flux, and coil turns generator', icon: '🧲' },
    { id: 'ripple-001', title: 'Wave Interference Ripple Tank', description: 'Simulate wave superposition, double source and fringe pattern', icon: '🌊' },
  ],
  chemistry: [
    { id: 'acid-001', title: 'Acid-Base pH', description: 'Determine pH and acidity levels', icon: '🧪' },
    { id: 'chem-001', title: 'Chemical Reactions', description: 'Explore reactivity and flame test magic', icon: '🔥' },
    { id: 'electrol-001', title: 'Electrolysis & Electroplating', description: 'Split water into hydrogen/oxygen gases and copper plate a key', icon: '🔋' },
    { id: 'gas-001', title: 'Gas Laws Sandbox', description: 'Explore Boyle, Charles, and Gay-Lussac rigid collision systems', icon: '🎈' },
    { id: 'kinetics-001', title: 'Kinetics & Equilibrium', description: 'Observe dynamic reversible reaction kinetics and activation barriers', icon: '🔄' },
  ],
  mathematics: [
    { id: 'quad-001', title: 'Quadratic Equations', description: 'Solve and visualize parabolas', icon: '📊' },
    { id: 'trig-001', title: 'Trigonometry Ratios', description: 'Visualize unit circle and standard ratios', icon: '📐' },
    { id: 'stats-001', title: 'Statistics Sandbox', description: 'Simulate Galton Board peg-drops with normal curve distribution overlays', icon: '📉' },
    { id: 'riemann-001', title: 'Calculus Limits & Riemann Sums', description: 'Explore integration limits, bounds, and approximation comparisons', icon: '➗' },
    { id: 'conics-001', title: 'Coordinate Geometry: Conic Sections', description: 'View 3D slicing of double-cones creating ellipses, parabolas, and hyperbolas', icon: '🌀' },
  ],
};

export function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div>Redirecting to login...</div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleExperiment = (expId: string) => {
    navigate(`/experiment/${expId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-2xl">⚗️</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">VLab</h1>
              <p className="text-xs text-gray-500">Science Simulations</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.role === 'student' ? `Grade ${user.grade}` : 'Educator'}</p>
            </div>
            <Button variant="secondary" onClick={handleLogout} size="sm">
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Card */}
        <Card className="mb-12 bg-gradient-to-r from-blue-600 to-purple-600 border-0">
          <Card.Body className="text-white py-8">
            <h2 className="text-3xl font-bold mb-2">Welcome, {user.name}! 👋</h2>
            <p className="text-blue-100 text-lg mb-4">
              Explore interactive simulations and learn science through hands-on experimentation.
            </p>
            {user.grade && (
              <p className="text-sm text-blue-200">
                Grade {user.grade}, Section {user.classSection}
              </p>
            )}
          </Card.Body>
        </Card>

        {/* Subject Selector */}
        <div className="mb-12">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Choose a Subject</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['physics', 'chemistry', 'mathematics'] as Subject[]).map((subject) => (
              <button
                key={subject}
                onClick={() => setSelectedSubject(selectedSubject === subject ? null : subject)}
                className={`p-6 rounded-2xl border-2 transition-all font-semibold text-lg ${
                  selectedSubject === subject
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300'
                }`}
              >
                <span className="text-3xl block mb-2">
                  {subject === 'physics' && '🔬'}
                  {subject === 'chemistry' && '⚛️'}
                  {subject === 'mathematics' && '📐'}
                </span>
                {subject.charAt(0).toUpperCase() + subject.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Experiments Grid */}
        {selectedSubject ? (
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {selectedSubject.charAt(0).toUpperCase() + selectedSubject.slice(1)} Simulations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {EXPERIMENTS_BY_SUBJECT[selectedSubject].map((exp) => (
                <Card key={exp.id} className="overflow-hidden hover:shadow-2xl transition-all hover:-translate-y-1">
                  <div className="h-24 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                    <span className="text-5xl">{exp.icon}</span>
                  </div>
                  <Card.Body>
                    <h4 className="text-xl font-bold text-gray-900 mb-2">{exp.title}</h4>
                    <p className="text-gray-600 text-sm mb-4">{exp.description}</p>
                  </Card.Body>
                  <Card.Footer>
                    <Button
                      variant="primary"
                      className="w-full"
                      onClick={() => handleExperiment(exp.id)}
                    >
                      Launch Simulation
                    </Button>
                  </Card.Footer>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎓</div>
            <p className="text-gray-600 text-lg mb-6">Select a subject to explore simulations</p>
            <p className="text-gray-500">Choose Physics, Chemistry, or Mathematics to get started</p>
          </div>
        )}
      </main>
    </div>
  );
}
