import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/auth.store';
import type { Subject } from '@/types';

interface ExperimentItem {
  id: string;
  title: string;
  subject: 'physics' | 'chemistry' | 'mathematics';
  description: string;
  icon: string;
  score: number;
  completed: string;
  status: 'Mastered' | 'Working Towards' | 'Needing Attention';
}

const ALL_EXPERIMENTS: ExperimentItem[] = [
  // Physics
  { id: 'pend-001', title: 'Simple Pendulum', subject: 'physics', description: 'Explore oscillatory motion and time period', icon: '⏱️', score: 82, completed: '3/3', status: 'Mastered' },
  { id: 'proj-001', title: 'Projectile Motion', subject: 'physics', description: 'Study motion under gravity', icon: '🚀', score: 53, completed: '2/3', status: 'Working Towards' },
  { id: 'ohms-001', title: "Ohm's Law", subject: 'physics', description: 'Study voltage, resistance, and current', icon: '⚡', score: 85, completed: '3/3', status: 'Mastered' },
  { id: 'optics-001', title: 'Optics Lab: Reflection/Refraction', subject: 'physics', description: 'Study mirrors, lenses, critical angles and ray tracing', icon: '🔍', score: 23, completed: '1/3', status: 'Needing Attention' },
  { id: 'emi-001', title: 'Electromagnetic Induction', subject: 'physics', description: 'Faradays law, magnetic flux, and coil turns generator', icon: '🧲', score: 62, completed: '2/3', status: 'Working Towards' },
  { id: 'ripple-001', title: 'Wave Interference Ripple Tank', subject: 'physics', description: 'Simulate wave superposition, double source and fringe pattern', icon: '🌊', score: 10, completed: '0/3', status: 'Needing Attention' },
  
  // Chemistry
  { id: 'acid-001', title: 'Acid-Base pH', subject: 'chemistry', description: 'Determine pH and acidity levels', icon: '🧪', score: 88, completed: '3/3', status: 'Mastered' },
  { id: 'chem-001', title: 'Chemical Reactions', subject: 'chemistry', description: 'Explore reactivity and flame test magic', icon: '🔥', score: 56, completed: '2/3', status: 'Working Towards' },
  { id: 'electrol-001', title: 'Electrolysis & Electroplating', subject: 'chemistry', description: 'Split water into hydrogen/oxygen gases and copper plate a key', icon: '🔋', score: 92, completed: '3/3', status: 'Mastered' },
  { id: 'gas-001', title: 'Gas Laws Sandbox', subject: 'chemistry', description: 'Explore Boyle, Charles, and Gay-Lussac rigid collision systems', icon: '🎈', score: 45, completed: '1/3', status: 'Needing Attention' },
  { id: 'kinetics-001', title: 'Kinetics & Equilibrium', subject: 'chemistry', description: 'Observe dynamic reversible reaction kinetics and activation barriers', icon: '🔄', score: 71, completed: '2/3', status: 'Working Towards' },

  // Mathematics
  { id: 'quad-001', title: 'Quadratic Equations', subject: 'mathematics', description: 'Solve and visualize parabolas', icon: '📊', score: 90, completed: '3/3', status: 'Mastered' },
  { id: 'trig-001', title: 'Trigonometry Ratios', subject: 'mathematics', description: 'Visualize unit circle and standard ratios', icon: '📐', score: 78, completed: '2/3', status: 'Working Towards' },
  { id: 'stats-001', title: 'Statistics Sandbox', subject: 'mathematics', description: 'Simulate Galton Board peg-drops with normal curve distribution overlays', icon: '📉', score: 30, completed: '1/3', status: 'Needing Attention' },
  { id: 'riemann-001', title: 'Calculus Limits & Riemann Sums', subject: 'mathematics', description: 'Explore integration limits, bounds, and approximation comparisons', icon: '➗', score: 50, completed: '1/3', status: 'Working Towards' },
  { id: 'conics-001', title: 'Coordinate Geometry: Conic Sections', subject: 'mathematics', description: 'View 3D slicing of double-cones creating ellipses, parabolas, and hyperbolas', icon: '🌀', score: 15, completed: '0/3', status: 'Needing Attention' },
];

export function StudentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all');

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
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

  const filteredExperiments = selectedSubject === 'all' 
    ? ALL_EXPERIMENTS 
    : ALL_EXPERIMENTS.filter(e => e.subject === selectedSubject);

  // Statistics counters
  const masteredCount = ALL_EXPERIMENTS.filter(e => e.status === 'Mastered').length;
  const workingCount = ALL_EXPERIMENTS.filter(e => e.status === 'Working Towards').length;
  const attentionCount = ALL_EXPERIMENTS.filter(e => e.status === 'Needing Attention').length;

  return (
    <div className="min-h-screen bg-[#f4f7f6] text-gray-800 font-sans pb-12">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-[#76c720] to-[#f9b115] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              🧪
            </div>
            <div>
              <span className="font-extrabold text-lg text-gray-900 tracking-tight">VLab</span>
              <span className="text-[10px] text-gray-400 block -mt-1 font-semibold">Science Sandbox</span>
            </div>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex gap-6 text-sm font-semibold text-gray-500">
            <span className="text-gray-900 border-b-2 border-blue-500 pb-1 cursor-pointer">Dashboard</span>
            <span className="hover:text-gray-800 cursor-pointer transition-colors">Prepare</span>
            <span className="hover:text-gray-800 cursor-pointer transition-colors">Teach</span>
            <span className="hover:text-gray-800 cursor-pointer transition-colors">Assess</span>
            <span className="hover:text-gray-800 cursor-pointer transition-colors">Monitor</span>
          </div>
        </div>

        {/* Profile and Settings */}
        <div className="flex items-center gap-4">
          <button className="text-gray-400 hover:text-red-500 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
          <button className="relative text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold border border-blue-200">
            {user.name.charAt(0)}
          </div>
          <button onClick={handleLogout} className="text-xs font-semibold text-gray-500 hover:text-red-600 border px-2.5 py-1.5 rounded-lg transition-all">
            Logout
          </button>
        </div>
      </nav>

      {/* Main Section */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Dashboard Header Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
            <p className="text-xs text-gray-400 font-semibold mt-0.5">Welcome back, {user.name}! Track your physics, chemistry, and math proficiencies.</p>
          </div>
          <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-2xl shadow-sm border border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Class Filter:</span>
            <select className="text-sm font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer">
              <option>Grade {user.grade || '10'}-A</option>
              <option>Grade {user.grade || '10'}-B</option>
            </select>
          </div>
        </div>

        {/* TOP ROW STATS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10">
          
          {/* Trophy & Performance Card (Double Wide) */}
          <div className="lg:col-span-2 bg-white rounded-[1.8rem] p-6 shadow-sm border border-gray-100 flex justify-between gap-4">
            {/* Trophy section */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Overall Score</span>
                <div className="text-4xl font-black text-gray-950 mt-2">68%</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center text-xl">
                  🏆
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block font-bold uppercase">Grade Average</span>
                  <span className="text-xs font-bold text-gray-700">72% overall</span>
                </div>
              </div>
            </div>

            {/* Work assigned section */}
            <div className="flex-1 flex flex-col justify-between items-end border-l border-gray-100 pl-4">
              <div className="text-right">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-wider block">Simulations</span>
                <div className="text-4xl font-black text-gray-950 mt-2">36 <span className="text-xs text-gray-400 font-normal">/ 45</span></div>
              </div>
              {/* Circular progress SVG */}
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-95" viewBox="0 0 36 36">
                  <path className="text-gray-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="text-[#76c720]" strokeDasharray="80, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                </svg>
                <div className="absolute text-[10px] font-extrabold text-gray-700">80%</div>
              </div>
            </div>
          </div>

          {/* Mastered Card (Green) */}
          <div className="bg-[#76c720] text-white rounded-[1.8rem] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute right-4 top-4 opacity-10 text-5xl group-hover:scale-110 transition-transform">🎓</div>
            <div>
              <div className="text-3xl font-black">{masteredCount}</div>
              <span className="text-xs font-bold opacity-90 block mt-1">Mastered Labs</span>
            </div>
            <div className="text-[10px] opacity-75 font-semibold mt-4 leading-snug">
              20% of class catalog<br />Grade avg: 75%
            </div>
          </div>

          {/* In Progress Card (Yellow) */}
          <div className="bg-[#f9b115] text-white rounded-[1.8rem] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute right-4 top-4 opacity-10 text-5xl group-hover:scale-110 transition-transform">⚙️</div>
            <div>
              <div className="text-3xl font-black">{workingCount}</div>
              <span className="text-xs font-bold opacity-90 block mt-1">Working Towards</span>
            </div>
            <div className="text-[10px] opacity-75 font-semibold mt-4 leading-snug">
              40% of class catalog<br />Grade avg: 62%
            </div>
          </div>

          {/* Needs Attention Card (Orange) */}
          <div className="bg-[#f25430] text-white rounded-[1.8rem] p-6 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute right-4 top-4 opacity-10 text-5xl group-hover:scale-110 transition-transform">🚨</div>
            <div>
              <div className="text-3xl font-black">{attentionCount}</div>
              <span className="text-xs font-bold opacity-90 block mt-1">Needs Attention</span>
            </div>
            <div className="text-[10px] opacity-75 font-semibold mt-4 leading-snug">
              20% of class catalog<br />Grade avg: 50%
            </div>
          </div>

        </div>

        {/* SUBJECT SEPARATOR & FILTERS */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Simulations Proficiency</h3>
          <div className="flex bg-white p-1 rounded-xl shadow-sm border border-gray-100 text-xs">
            {(['all', 'physics', 'chemistry', 'mathematics'] as const).map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all uppercase ${
                  selectedSubject === sub 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* PROFICIENCY LIST */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-wider border-b border-gray-100">
                  <th className="px-6 py-4">Simulation Name</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Avg Score</th>
                  <th className="px-6 py-4">Progress</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm font-semibold">
                {filteredExperiments.map((exp) => {
                  // Set background row highlight based on status
                  let rowBg = 'hover:bg-gray-50/50';
                  let statusBg = '';
                  let statusText = '';

                  if (exp.status === 'Mastered') {
                    rowBg = 'bg-[#76c720]/5 hover:bg-[#76c720]/10';
                    statusBg = 'bg-[#76c720]/15 text-[#62a51a]';
                    statusText = 'Mastered';
                  } else if (exp.status === 'Working Towards') {
                    rowBg = 'bg-[#f9b115]/5 hover:bg-[#f9b115]/10';
                    statusBg = 'bg-[#f9b115]/15 text-[#d9970c]';
                    statusText = 'Working Towards';
                  } else {
                    rowBg = 'bg-[#f25430]/5 hover:bg-[#f25430]/10';
                    statusBg = 'bg-[#f25430]/15 text-[#ce4120]';
                    statusText = 'Needs Attention';
                  }

                  return (
                    <tr key={exp.id} className={`${rowBg} transition-colors`}>
                      {/* Title & Icon */}
                      <td className="px-6 py-4.5 flex items-center gap-3">
                        <span className="text-2xl">{exp.icon}</span>
                        <div>
                          <p className="font-extrabold text-gray-900 leading-tight">{exp.title}</p>
                          <p className="text-[11px] text-gray-400 font-semibold mt-0.5 max-w-xs truncate">{exp.description}</p>
                        </div>
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4.5">
                        <span className="text-xs uppercase font-extrabold text-gray-400 tracking-wider">
                          {exp.subject}
                        </span>
                      </td>

                      {/* Score bar */}
                      <td className="px-6 py-4.5">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${
                                exp.status === 'Mastered' ? 'bg-[#76c720]' : exp.status === 'Working Towards' ? 'bg-[#f9b115]' : 'bg-[#f25430]'
                              }`}
                              style={{ width: `${exp.score}%` }}
                            />
                          </div>
                          <span className="font-mono font-bold text-gray-700">{exp.score}%</span>
                        </div>
                      </td>

                      {/* Progress steps */}
                      <td className="px-6 py-4.5 font-mono text-xs text-gray-400">
                        {exp.completed} steps
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4.5 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-tight inline-block ${statusBg}`}>
                          {statusText}
                        </span>
                      </td>

                      {/* Launch Button */}
                      <td className="px-6 py-4.5 text-right">
                        <Button 
                          variant="primary" 
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-1.5 px-3.5 text-xs font-bold shadow-sm"
                          onClick={() => handleExperiment(exp.id)}
                        >
                          Launch Lab
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
