import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Map as MapIcon,
  Calculator,
  FileText,
  User,
  Activity,
  MessageSquare,
  Menu,
  X,
  LogOut,
  Building2,
  Zap,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  Search,
  Send,
  Bot,
  Briefcase,
  TrendingUp,
  DollarSign,
  FileCheck
} from 'lucide-react';
import { auth, googleProvider, db } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// --- MOCK DATA ---

const LANDMARKS = [
  { id: 1, name: "Cagayan de Oro Port", type: "Logistics", x: 80, y: 20 },
  { id: 2, name: "Laguindingan Airport", type: "Logistics", x: 10, y: 10 },
  { id: 3, name: "Xavier University", type: "Education", x: 60, y: 60 },
  { id: 4, name: "Limketkai Center", type: "Commercial", x: 70, y: 50 },
  { id: 5, name: "Pueblo de Oro IT Park", type: "Business", x: 30, y: 40 },
];

const ZONES = [
  { id: 'industrial', name: 'Industrial Zone', color: 'bg-purple-500/30 border-purple-500', x: 10, y: 10, w: 30, h: 30 },
  { id: 'commercial', name: 'Commercial Zone', color: 'bg-blue-500/30 border-blue-500', x: 60, y: 40, w: 30, h: 30 },
  { id: 'flood', name: 'Flood Hazard', color: 'bg-red-500/30 border-red-500', x: 40, y: 70, w: 40, h: 20 },
];

const DOCUMENTS = [
  { id: 1, name: "SEC Registration", status: "Verified", date: "2024-01-15" },
  { id: 2, name: "DTI Permit", status: "Verified", date: "2024-02-10" },
  { id: 3, name: "Mayor's Permit", status: "Pending", date: "2024-11-20" },
  { id: 4, name: "Environmental Clearance", status: "Expired", date: "2023-10-05" },
];

const TRACKER_STEPS = [
  { id: 1, title: "Application Submitted", date: "Nov 20, 2024", status: "completed" },
  { id: 2, title: "Document Verification", date: "Nov 21, 2024", status: "completed" },
  { id: 3, title: "Zoning Review", date: "Est. Nov 25, 2024", status: "in-progress" },
  { id: 4, title: "Fire Safety Inspection", date: "Est. Nov 28, 2024", status: "pending" },
  { id: 5, title: "Permit Issuance", date: "Est. Dec 01, 2024", status: "pending" },
];

const CHAT_RESPONSES = {
  "tax": "According to the Local Investment Code 2024, new enterprises in CDO are eligible for a 5-year Real Property Tax holiday. Business tax is waived for the first 3 years for pioneer industries.",
  "zoning": "CDO's Zoning Ordinance (City Ord. 123-2023) designates Uptown as a mixed-use growth area. Industrial activities are concentrated in the PHIVIDEC area and designated ecozones.",
  "permit": "The 'One-Stop' processing guarantees permit issuance within 3 days for compliant applications. You need: SEC/DTI Reg, Barangay Clearance, and Locational Clearance.",
  "default": "I can help with taxes, zoning, and permits. Try asking about 'tax incentives' or 'zoning laws'."
};

const USER_PROFILE = {
  name: "John Doe",
  company: "Acme Corp",
  industry: "Manufacturing",
  budget: "₱50M - ₱100M",
  origin: "International",
  email: "john.doe@acme.com"
};

// --- COMPONENTS ---

const Sidebar = ({ activeTab, setActiveTab, isOpen, toggleSidebar, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Site Scouter (GIS)', icon: MapIcon },
    { id: 'cost', label: 'Cost Estimator', icon: Calculator },
    { id: 'passport', label: 'Data Passport', icon: FileText },
    { id: 'tracker', label: 'App Tracker', icon: Activity },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">SENTINEL</span>
          </div>
          <button onClick={toggleSidebar} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 py-6 overflow-y-auto">
          <div className="px-4 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Main Menu</div>
          <nav className="space-y-1 px-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); if (window.innerWidth < 768) toggleSidebar(); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.company}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const Dashboard = () => {
  const metrics = [
    { label: "Regional GDP Growth", value: "6.8%", trend: "+1.2%", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Active Investments", value: "₱12.5B", trend: "+8.5%", icon: DollarSign, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Jobs Created", value: "15,400", trend: "+2.4%", icon: Users, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Pending Applications", value: "142", trend: "-5%", icon: FileCheck, color: "text-slate-500", bg: "bg-slate-500/10" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Executive Dashboard</h2>
        <p className="text-slate-500">Overview of Cagayan de Oro's economic pulse.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-lg ${metric.bg}`}>
                <metric.icon className={`w-6 h-6 ${metric.color}`} />
              </div>
              <span className={`text-sm font-medium ${metric.trend.startsWith('+') ? 'text-emerald-600' : 'text-red-600'}`}>
                {metric.trend}
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-bold text-slate-900">{metric.value}</h3>
              <p className="text-sm text-slate-500 mt-1">{metric.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Recent Investment Activity</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="w-2 h-2 mt-2 rounded-full bg-blue-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-slate-900">New Logistics Hub Application</p>
                  <p className="text-xs text-slate-500">Submitted by TransGlobal Logistics • 2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors">
              + New Permit Application
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors">
              Download Investor Guide
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors">
              Schedule Consultation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const GISMap = () => {
  const [layers, setLayers] = useState({ industrial: true, commercial: true, flood: false });
  const [aiMode, setAiMode] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(null);

  const toggleLayer = (layer) => setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));

  const handleMapClick = (e) => {
    if (!aiMode) return;

    // Simulate map coordinates (0-100)
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Find nearest landmark
    let nearest = null;
    let minDist = Infinity;

    LANDMARKS.forEach(lm => {
      const dist = Math.sqrt(Math.pow(lm.x - x, 2) + Math.pow(lm.y - y, 2));
      if (dist < minDist) {
        minDist = dist;
        nearest = lm;
      }
    });

    let recommendation = "Suitable for general development.";
    if (nearest) {
      if (nearest.type === "Logistics") recommendation = `High Potential: Logistics/Warehousing (Near ${nearest.name})`;
      else if (nearest.type === "Education") recommendation = `Opportunity: Student Housing/Retail (Near ${nearest.name})`;
      else if (nearest.type === "Commercial") recommendation = `Prime Spot: Retail/Office Space (Near ${nearest.name})`;
      else if (nearest.type === "Business") recommendation = `Ideal for: BPO/Tech Hub (Near ${nearest.name})`;
    }

    setSelectedPoint({ x, y, recommendation, nearest });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-4 animate-fade-in">
      <div className="flex-1 bg-slate-100 rounded-xl border border-slate-300 relative overflow-hidden group">
        {/* Map Controls */}
        <div className="absolute top-4 right-4 z-10 bg-white p-2 rounded-lg shadow-md space-y-2">
          <div className="text-xs font-bold text-slate-500 uppercase mb-1 px-1">Layers</div>
          {Object.keys(layers).map(layer => (
            <label key={layer} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-slate-50 p-1 rounded">
              <input
                type="checkbox"
                checked={layers[layer]}
                onChange={() => toggleLayer(layer)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span className="capitalize">{layer}</span>
            </label>
          ))}
          <div className="border-t border-slate-200 my-2 pt-2">
            <button
              onClick={() => { setAiMode(!aiMode); setSelectedPoint(null); }}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${aiMode ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              <Bot className="w-4 h-4" />
              AI Scouter {aiMode ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Map Canvas */}
        <div
          className={`w-full h-full relative bg-slate-200 ${aiMode ? 'cursor-crosshair' : 'cursor-default'}`}
          onClick={handleMapClick}
        >
          {/* Grid Lines */}
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
          </div>

          {/* Zones */}
          {layers.industrial && ZONES.filter(z => z.id === 'industrial').map(z => (
            <div key={z.id} className={`absolute ${z.color} flex items-center justify-center text-xs font-bold text-purple-900 uppercase tracking-wider border-2`}
              style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}>
              {z.name}
            </div>
          ))}
          {layers.commercial && ZONES.filter(z => z.id === 'commercial').map(z => (
            <div key={z.id} className={`absolute ${z.color} flex items-center justify-center text-xs font-bold text-blue-900 uppercase tracking-wider border-2`}
              style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}>
              {z.name}
            </div>
          ))}
          {layers.flood && ZONES.filter(z => z.id === 'flood').map(z => (
            <div key={z.id} className={`absolute ${z.color} flex items-center justify-center text-xs font-bold text-red-900 uppercase tracking-wider border-2`}
              style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}>
              {z.name}
            </div>
          ))}

          {/* Landmarks */}
          {LANDMARKS.map(lm => (
            <div key={lm.id} className="absolute transform -translate-x-1/2 -translate-y-1/2 group/marker"
              style={{ left: `${lm.x}%`, top: `${lm.y}%` }}>
              <MapIcon className="w-6 h-6 text-slate-700 drop-shadow-md" />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 group-hover/marker:opacity-100 whitespace-nowrap transition-opacity pointer-events-none">
                {lm.name}
              </div>
            </div>
          ))}

          {/* Selected Point (AI Mode) */}
          {selectedPoint && (
            <div className="absolute transform -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${selectedPoint.x}%`, top: `${selectedPoint.y}%` }}>
              <div className="w-4 h-4 bg-purple-500 rounded-full animate-ping absolute inset-0"></div>
              <div className="w-4 h-4 bg-purple-600 rounded-full relative border-2 border-white shadow-lg"></div>
            </div>
          )}
        </div>
      </div>

      {/* AI Recommendation Panel */}
      {aiMode && (
        <div className="w-full lg:w-80 bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-slate-900">AI Site Analyst</h3>
          </div>

          {selectedPoint ? (
            <div className="space-y-4 animate-slide-up">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                <p className="text-xs font-bold text-purple-600 uppercase mb-1">Recommendation</p>
                <p className="text-sm font-medium text-purple-900">{selectedPoint.recommendation}</p>
              </div>
              {selectedPoint.nearest && (
                <div className="text-sm text-slate-600">
                  <p><strong>Nearest Landmark:</strong> {selectedPoint.nearest.name}</p>
                  <p><strong>Type:</strong> {selectedPoint.nearest.type}</p>
                </div>
              )}
              <button className="w-full py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
                Generate Full Report
              </button>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center text-slate-400 text-sm">
              <p>Click anywhere on the map to get an AI-powered site assessment.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const CostEstimator = () => {
  const [values, setValues] = useState({ size: 100, employees: 5, power: 500 });

  const rates = {
    rent: 500, // per sqm
    wage: 438 * 22, // monthly (22 days)
    power: 11.50 // per kWh
  };

  const costs = useMemo(() => ({
    rent: values.size * rates.rent,
    labor: values.employees * rates.wage,
    power: values.power * rates.power,
    total: (values.size * rates.rent) + (values.employees * rates.wage) + (values.power * rates.power)
  }), [values]);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Cost of Doing Business Estimator</h2>
        <p className="text-slate-500">Real-time operational expense calculation based on CDO rates.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Facility Size (sqm)</label>
            <input
              type="number"
              value={values.size}
              onChange={(e) => setValues({ ...values, size: Number(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-slate-500 mt-1">Avg. Rate: ₱{rates.rent}/sqm</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Number of Employees</label>
            <input
              type="number"
              value={values.employees}
              onChange={(e) => setValues({ ...values, employees: Number(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-slate-500 mt-1">Min. Wage: ₱438/day</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Power Consumption (kWh)</label>
            <input
              type="number"
              value={values.power}
              onChange={(e) => setValues({ ...values, power: Number(e.target.value) })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-slate-500 mt-1">Rate: ₱{rates.power}/kWh</p>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-6">Estimated Monthly OpEx</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                <span className="text-slate-400">Facility Rent</span>
                <span className="font-mono">₱{costs.rent.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                <span className="text-slate-400">Labor Cost</span>
                <span className="font-mono">₱{costs.labor.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-700">
                <span className="text-slate-400">Electricity</span>
                <span className="font-mono">₱{costs.power.toLocaleString()}</span>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-slate-700">
            <div className="flex justify-between items-end">
              <span className="text-sm text-slate-400">Total Monthly</span>
              <span className="text-3xl font-bold text-emerald-400">₱{costs.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DataPassport = () => {
  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Universal Data Passport</h2>
          <p className="text-slate-500">Your digital vault for verified government documents.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Document Name</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date Uploaded</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {DOCUMENTS.map((doc) => (
              <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{doc.name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${doc.status === 'Verified' ? 'bg-emerald-100 text-emerald-700' :
                    doc.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                    {doc.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-500 text-sm">{doc.date}</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AppTracker = () => {
  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Application Tracker</h2>
        <p className="text-slate-500">Track the real-time status of your permits.</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200"></div>

          <div className="space-y-8">
            {TRACKER_STEPS.map((step, idx) => (
              <div key={step.id} className="relative flex items-start gap-6">
                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 ${step.status === 'completed' ? 'bg-emerald-500 border-emerald-500 text-white' :
                  step.status === 'in-progress' ? 'bg-white border-blue-500 text-blue-500' :
                    'bg-white border-slate-300 text-slate-300'
                  }`}>
                  {step.status === 'completed' ? <CheckCircle className="w-5 h-5" /> :
                    step.status === 'in-progress' ? <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" /> :
                      <div className="w-3 h-3 bg-slate-300 rounded-full" />}
                </div>
                <div className="flex-1 pt-1">
                  <div className="flex justify-between items-start">
                    <h3 className={`font-bold ${step.status === 'completed' ? 'text-slate-900' :
                      step.status === 'in-progress' ? 'text-blue-600' :
                        'text-slate-400'
                      }`}>{step.title}</h3>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">{step.date}</span>
                  </div>
                  {step.status === 'in-progress' && (
                    <p className="text-sm text-slate-500 mt-1">Currently under review by the City Planning Office.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Profile = ({ user, setUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(user);

  const handleSave = () => {
    setUser(formData);
    setIsEditing(false);
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Investor Profile</h2>
          <p className="text-slate-500">Manage your company details and preferences.</p>
        </div>
        <button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isEditing ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
        >
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </button>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
            <input
              disabled={!isEditing}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
            <input
              disabled={!isEditing}
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Industry Sector</label>
            <select
              disabled={!isEditing}
              value={formData.industry}
              onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 disabled:bg-slate-50 disabled:text-slate-500"
            >
              <option>Manufacturing</option>
              <option>Technology</option>
              <option>Agriculture</option>
              <option>Tourism</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Investment Budget</label>
            <input
              disabled={!isEditing}
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 disabled:bg-slate-50 disabled:text-slate-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const GenAIAnalyst = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your Ghost GenAI Analyst. Ask me about taxes, zoning, or permits in CDO.", sender: 'bot' }
  ]);
  const [input, setInput] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    // Simulate AI response
    setTimeout(() => {
      const lowerInput = userMsg.text.toLowerCase();
      let responseText = CHAT_RESPONSES.default;

      if (lowerInput.includes('tax')) responseText = CHAT_RESPONSES.tax;
      else if (lowerInput.includes('zoning')) responseText = CHAT_RESPONSES.zoning;
      else if (lowerInput.includes('permit')) responseText = CHAT_RESPONSES.permit;

      setMessages(prev => [...prev, { id: Date.now() + 1, text: responseText, sender: 'bot' }]);
    }, 600);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-80 md:w-96 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col animate-slide-up" style={{ height: '500px' }}>
          <div className="p-4 bg-slate-900 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-bold">Ghost GenAI Analyst</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                  }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about taxes, zoning..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 text-sm"
            />
            <button type="submit" className="p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 hover:scale-105 transition-all"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>
    </div>
  );
};

const LoginScreen = () => {
  const handleGoogleLogin = async () => {
    try {
      console.log("Attempting Google Sign-In...");
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google", error);
      alert("Failed to sign in with Google. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sentinel Platform</h1>
          <p className="text-slate-500 mt-2">Unified Investment Operating System</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Sign in with Google
          </button>
        </div>

        <div className="mt-6 text-center text-xs text-slate-400">
          &copy; 2024 Cagayan de Oro City Government (Oro-TIPC)
        </div>
      </div>
    </div>
  );
};

const OnboardingScreen = ({ user, onComplete }) => {
  const [formData, setFormData] = useState({
    company: "",
    industry: "Manufacturing",
    budget: "",
    origin: "Local"
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({
      ...formData,
      onboardingComplete: true
    });
  };

  const handleSkip = () => {
    onComplete({
      onboardingComplete: true
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-600/20">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}!</h1>
          <p className="text-slate-500 mt-2">Let's set up your investor profile to personalize your experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
              <input
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Acme Corp"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Industry Sector</label>
              <select
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option>Manufacturing</option>
                <option>Technology</option>
                <option>Agriculture</option>
                <option>Tourism</option>
                <option>Logistics</option>
                <option>Real Estate</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Investment Budget Range</label>
              <input
                required
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. ₱50M - ₱100M"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Origin</label>
              <select
                value={formData.origin}
                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option>Local</option>
                <option>National</option>
                <option>International</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">
              Complete Profile
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="w-full py-3 bg-white text-slate-500 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- MAIN APP ---

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Fetch or create user profile in Firestore
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setProfileData(userSnap.data());
        } else {
          // Create new profile with onboarding flag
          const newProfile = {
            name: currentUser.displayName || "New Investor",
            email: currentUser.email,
            uid: currentUser.uid,
            onboardingComplete: false,
            company: "",
            industry: "Manufacturing",
            budget: "",
            origin: "Local"
          };
          await setDoc(userRef, newProfile);
          setProfileData(newProfile);
        }
      } else {
        setUser(null);
        setProfileData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const updateProfile = async (newData) => {
    if (!user) return;
    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, newData, { merge: true });
      setProfileData({ ...profileData, ...newData });
      if (newData.onboardingComplete) {
        // No alert for onboarding completion, just transition
      } else {
        alert("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Error updating profile", error);
      alert("Failed to update profile.");
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading Sentinel Platform...</div>;
  }

  if (!user) {
    return <LoginScreen />;
  }

  // Show onboarding if profile exists but onboarding is not complete
  if (profileData && !profileData.onboardingComplete) {
    return <OnboardingScreen user={profileData} onComplete={updateProfile} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        user={profileData || USER_PROFILE}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-slate-500">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600">
              <Search className="w-5 h-5" />
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700">
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'map' && <GISMap />}
          {activeTab === 'cost' && <CostEstimator />}
          {activeTab === 'passport' && <DataPassport />}
          {activeTab === 'tracker' && <AppTracker />}
          {activeTab === 'profile' && <Profile user={profileData || USER_PROFILE} setUser={updateProfile} />}
        </main>
      </div>

      <GenAIAnalyst />
    </div>
  );
}

export default App;
