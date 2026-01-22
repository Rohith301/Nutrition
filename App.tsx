
import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, NavLink, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { 
  Home, 
  Users, 
  PlusCircle, 
  MessageSquare, 
  BookOpen, 
  Bell, 
  Search,
  ChevronRight,
  Baby,
  Heart,
  ShieldCheck,
  Activity,
  ArrowLeft,
  LayoutDashboard,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Map as MapIcon,
  LogOut,
  User as UserIcon,
  Lock,
  UserPlus,
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { MOCK_BENEFICIARIES, GOVT_SCHEMES, KPI_DATA } from './constants';
import { Beneficiary, BeneficiaryType, UserRole, User } from './types';
import { getHealthAdvice, searchGovtSchemes } from './geminiService';

// --- Auth Context Mock ---
const useAuth = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('mch_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [registeredBeneficiaries, setRegisteredBeneficiaries] = useState<Beneficiary[]>(() => {
    const saved = localStorage.getItem('mch_beneficiaries');
    return saved ? JSON.parse(saved) : MOCK_BENEFICIARIES;
  });

  const register = (details: Partial<Beneficiary>) => {
    const newBeneficiary: Beneficiary = {
      id: `ben_${Date.now()}`,
      name: details.name || '',
      type: details.type || BeneficiaryType.MOTHER,
      age: details.age || 0,
      birthDate: details.birthDate || '',
      lastPeriodDate: details.lastPeriodDate,
      location: details.location || '',
      schemes: details.schemes || [],
      metrics: [{ date: new Date().toISOString().split('T')[0], weight: details.metrics?.[0]?.weight || 0 }],
      immunizations: []
    };

    const updated = [...registeredBeneficiaries, newBeneficiary];
    setRegisteredBeneficiaries(updated);
    localStorage.setItem('mch_beneficiaries', JSON.stringify(updated));

    const newUser: User = {
      id: `user_${newBeneficiary.id}`,
      name: newBeneficiary.name,
      role: UserRole.MATERNAL,
      beneficiaryId: newBeneficiary.id
    };
    setUser(newUser);
    localStorage.setItem('mch_user', JSON.stringify(newUser));
    return newBeneficiary;
  };

  const login = (role: UserRole, credentials?: { name: string }) => {
    let newUser: User;
    if (role === UserRole.ADMIN) {
      newUser = {
        id: 'admin_01',
        name: 'Dr. Sharma (MO)',
        role: UserRole.ADMIN
      };
    } else {
      const found = registeredBeneficiaries.find(b => b.name.toLowerCase() === credentials?.name.toLowerCase());
      if (found) {
        newUser = {
          id: `user_${found.id}`,
          name: found.name,
          role: UserRole.MATERNAL,
          beneficiaryId: found.id
        };
      } else {
        throw new Error("Beneficiary not found. Please register first.");
      }
    }
    setUser(newUser);
    localStorage.setItem('mch_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mch_user');
  };

  return { user, login, logout, register, registeredBeneficiaries };
};

// --- Shared Components ---

const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-3xl shadow-sm border border-emerald-50 p-6 ${className} ${onClick ? 'active:scale-[0.97] transition-all cursor-pointer hover:shadow-md' : ''}`}
  >
    {children}
  </div>
);

const Badge: React.FC<{ type: BeneficiaryType }> = ({ type }) => (
  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
    type === BeneficiaryType.MOTHER ? 'bg-emerald-100 text-emerald-600' : 'bg-sky-100 text-sky-600'
  }`}>
    {type}
  </span>
);

// --- Pages ---

const AuthPage: React.FC<{ 
  onLogin: (role: UserRole, creds?: { name: string }) => void, 
  onRegister: (details: Partial<Beneficiary>) => void 
}> = ({ onLogin, onRegister }) => {
  const [view, setView] = useState<'selection' | 'login_maternal' | 'register'>('selection');
  const [regStep, setRegStep] = useState(1);
  const [loginName, setLoginName] = useState('');
  const [error, setError] = useState('');
  
  const [regData, setRegData] = useState<Partial<Beneficiary>>({
    type: BeneficiaryType.MOTHER,
    schemes: []
  });

  const handleMaternalLogin = () => {
    try {
      onLogin(UserRole.MATERNAL, { name: loginName });
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleRegistration = () => {
    if (!regData.name || !regData.location || !regData.birthDate) {
      setError("Please fill all required fields");
      return;
    }
    onRegister(regData);
  };

  const toggleScheme = (id: string) => {
    setRegData(prev => ({
      ...prev,
      schemes: prev.schemes?.includes(id) 
        ? prev.schemes.filter(s => s !== id) 
        : [...(prev.schemes || []), id]
    }));
  };

  if (view === 'selection') {
    return (
      <div className="min-h-screen flex flex-col justify-center px-8 bg-gradient-to-b from-emerald-50/50 via-white to-sky-50/50">
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center text-white font-bold text-4xl mx-auto shadow-xl shadow-emerald-100 mb-6 rotate-3">M</div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">MCH Monitor</h1>
          <p className="text-emerald-600/70 text-sm font-medium">Safe Motherhood, Healthy Future</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => onLogin(UserRole.ADMIN)}
            className="w-full flex items-center gap-4 bg-white p-6 rounded-[2rem] border border-emerald-100 shadow-sm active:scale-[0.98] transition-all group"
          >
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all">
              <ShieldCheck size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-800 text-lg">Health Officer</p>
              <p className="text-slate-400 text-xs">Login as Medical Staff</p>
            </div>
            <ChevronRight className="ml-auto text-emerald-200" size={20} />
          </button>

          <button 
            onClick={() => setView('login_maternal')}
            className="w-full flex items-center gap-4 bg-white p-6 rounded-[2rem] border border-sky-100 shadow-sm active:scale-[0.98] transition-all group"
          >
            <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-600 group-hover:bg-sky-500 group-hover:text-white transition-all">
              <UserIcon size={24} />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-800 text-lg">Maternal Profile</p>
              <p className="text-slate-400 text-xs">Registered Beneficiaries</p>
            </div>
            <ChevronRight className="ml-auto text-sky-200" size={20} />
          </button>

          <div className="pt-6">
            <button 
              onClick={() => setView('register')}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white p-5 rounded-[2rem] font-bold shadow-xl shadow-emerald-100 active:scale-[0.98] transition-all hover:bg-emerald-700"
            >
              <UserPlus size={22} />
              Register New Beneficiary
            </button>
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-slate-300 text-[10px] font-bold uppercase tracking-[0.2em]">National Health Mission</p>
        </div>
      </div>
    );
  }

  if (view === 'login_maternal') {
    return (
      <div className="min-h-screen flex flex-col justify-center px-8 bg-white">
        <button onClick={() => setView('selection')} className="absolute top-12 left-6 text-slate-400 hover:text-emerald-500">
          <ArrowLeft size={24} />
        </button>
        <div className="mb-10">
          <h1 className="text-4xl font-black text-slate-900 mb-2">Namaste.</h1>
          <p className="text-slate-400 font-medium">Please sign in to your health portal</p>
        </div>
        <div className="space-y-6">
          <div>
            <label className="text-[10px] font-black text-emerald-600 uppercase mb-3 block tracking-widest">Full Name</label>
            <div className="flex items-center gap-3 bg-emerald-50/30 p-5 rounded-2xl border border-emerald-50 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100 transition-all">
              <UserIcon size={20} className="text-emerald-400" />
              <input 
                type="text" 
                placeholder="Enter registered name" 
                className="bg-transparent flex-1 outline-none text-slate-800 font-bold placeholder:text-slate-300"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
              />
            </div>
          </div>
          {error && <p className="text-rose-500 text-xs font-bold bg-rose-50 p-3 rounded-lg border border-rose-100">! {error}</p>}
          <button 
            onClick={handleMaternalLogin}
            className="w-full bg-emerald-600 text-white p-5 rounded-2xl font-black active:scale-[0.98] transition-all mt-4 flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
          >
            Sign In <ArrowRight size={22} />
          </button>
          <p className="text-center text-sm text-slate-400 font-medium pt-6">
            Not registered yet? <button onClick={() => setView('register')} className="text-emerald-600 font-black decoration-2 underline-offset-4 underline">Start Here</button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col px-8 py-14 bg-white overflow-y-auto no-scrollbar">
      <button onClick={() => setView('selection')} className="text-slate-300 mb-10 self-start hover:text-emerald-500">
        <ArrowLeft size={24} />
      </button>

      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-1.5 w-10 bg-emerald-500 rounded-full"></div>
          <div className={`h-1.5 w-10 ${regStep >= 2 ? 'bg-emerald-500' : 'bg-emerald-100'} rounded-full`}></div>
          <div className={`h-1.5 w-10 ${regStep >= 3 ? 'bg-emerald-500' : 'bg-emerald-100'} rounded-full`}></div>
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-1">Join the Program</h1>
        <p className="text-slate-400 text-sm font-medium">Provide details for Step {regStep}</p>
      </div>

      <div className="space-y-8 flex-1">
        {regStep === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
             <div className="grid grid-cols-2 gap-4">
               <button 
                onClick={() => setRegData({...regData, type: BeneficiaryType.MOTHER})}
                className={`p-6 rounded-[2rem] border-2 flex flex-col items-center gap-3 transition-all ${regData.type === BeneficiaryType.MOTHER ? 'border-emerald-500 bg-emerald-50 text-emerald-600 shadow-xl shadow-emerald-50' : 'border-slate-50 text-slate-300 grayscale'}`}
               >
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${regData.type === BeneficiaryType.MOTHER ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>
                    <Heart size={28} />
                 </div>
                 <span className="font-black text-xs uppercase tracking-widest">Mother</span>
               </button>
               <button 
                onClick={() => setRegData({...regData, type: BeneficiaryType.CHILD})}
                className={`p-6 rounded-[2rem] border-2 flex flex-col items-center gap-3 transition-all ${regData.type === BeneficiaryType.CHILD ? 'border-sky-500 bg-sky-50 text-sky-600 shadow-xl shadow-sky-50' : 'border-slate-50 text-slate-300 grayscale'}`}
               >
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${regData.type === BeneficiaryType.CHILD ? 'bg-sky-500 text-white' : 'bg-slate-100'}`}>
                    <Baby size={28} />
                 </div>
                 <span className="font-black text-xs uppercase tracking-widest">Child</span>
               </button>
             </div>
             
             <div className="space-y-5">
                <div>
                  <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="E.g. Anjali Sharma" 
                    className="w-full bg-emerald-50/30 p-5 rounded-2xl border border-emerald-50 outline-none font-bold focus:border-emerald-500"
                    value={regData.name || ''}
                    onChange={(e) => setRegData({...regData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Date of Birth</label>
                  <div className="relative">
                    <Calendar className="absolute left-5 top-5 text-emerald-400" size={18} />
                    <input 
                      type="date" 
                      className="w-full bg-emerald-50/30 p-5 pl-14 rounded-2xl border border-emerald-50 outline-none font-bold"
                      value={regData.birthDate || ''}
                      onChange={(e) => setRegData({...regData, birthDate: e.target.value, age: 2025 - (e.target.value ? parseInt(e.target.value.split('-')[0]) : 0)})}
                    />
                  </div>
                </div>
             </div>
          </div>
        )}

        {regStep === 2 && (
           <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
             <div>
                <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Village / Block</label>
                <div className="relative">
                  <MapPin className="absolute left-5 top-5 text-emerald-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search your village" 
                    className="w-full bg-emerald-50/30 p-5 pl-14 rounded-2xl border border-emerald-50 outline-none font-bold focus:border-emerald-500"
                    value={regData.location || ''}
                    onChange={(e) => setRegData({...regData, location: e.target.value})}
                  />
                </div>
              </div>
              {regData.type === BeneficiaryType.MOTHER && (
                <div>
                  <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Last Period Date (LMP)</label>
                  <input 
                    type="date" 
                    className="w-full bg-emerald-50/30 p-5 rounded-2xl border border-emerald-50 outline-none font-bold"
                    value={regData.lastPeriodDate || ''}
                    onChange={(e) => setRegData({...regData, lastPeriodDate: e.target.value})}
                  />
                  <p className="text-[10px] text-emerald-400/70 font-bold mt-3 bg-emerald-50 p-2 rounded-lg">Estimated Delivery Date: TBD</p>
                </div>
              )}
              <div>
                <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Current Weight (kg)</label>
                <input 
                  type="number" 
                  placeholder="0.0" 
                  className="w-full bg-emerald-50/30 p-5 rounded-2xl border border-emerald-50 outline-none font-black text-2xl text-emerald-700"
                  onChange={(e) => setRegData({...regData, metrics: [{date: new Date().toISOString(), weight: parseFloat(e.target.value)}]})}
                />
              </div>
           </div>
        )}

        {regStep === 3 && (
          <div className="space-y-5 animate-in slide-in-from-right-4 fade-in duration-300">
             <label className="text-[10px] font-black text-emerald-600 uppercase mb-2 block tracking-widest">Eligible Schemes</label>
             <div className="space-y-4">
               {GOVT_SCHEMES.map(s => (
                 <button 
                  key={s.id} 
                  onClick={() => toggleScheme(s.id)}
                  className={`w-full p-6 rounded-3xl border-2 text-left transition-all ${regData.schemes?.includes(s.id) ? 'border-emerald-500 bg-emerald-50/50 shadow-lg shadow-emerald-50' : 'border-slate-50 opacity-60'}`}
                 >
                   <div className="flex justify-between items-center mb-1">
                     <span className="font-black text-slate-800 text-lg">{s.name}</span>
                     {regData.schemes?.includes(s.id) ? (
                        <div className="bg-emerald-500 text-white p-1 rounded-full"><ShieldCheck size={16} /></div>
                     ) : (
                        <div className="bg-slate-100 p-1 rounded-full"><PlusCircle size={16} className="text-slate-300" /></div>
                     )}
                   </div>
                   <p className="text-xs text-slate-400 font-medium leading-relaxed">{s.description}</p>
                 </button>
               ))}
             </div>
          </div>
        )}
      </div>

      <div className="pt-10 flex gap-4">
        {regStep > 1 && (
          <button 
            onClick={() => setRegStep(prev => prev - 1)}
            className="flex-1 p-5 bg-slate-50 text-slate-400 rounded-2xl font-black text-sm uppercase tracking-widest active:bg-slate-100"
          >
            Back
          </button>
        )}
        <button 
          onClick={() => {
            if (regStep < 3) setRegStep(prev => prev + 1);
            else handleRegistration();
          }}
          className={`flex-[2] p-5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition-all ${regStep === 3 ? 'bg-emerald-600 text-white shadow-emerald-100' : 'bg-slate-900 text-white shadow-slate-100'}`}
        >
          {regStep === 3 ? 'Finish' : 'Next'} 
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

const AdminDashboard: React.FC = () => {
  const [filterScheme, setFilterScheme] = useState('ALL');
  const [filterRegion, setFilterRegion] = useState('ALL');

  return (
    <div className="space-y-8 pb-24 pt-4">
      <div className="flex flex-col gap-1 px-1">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Performance Overview</h1>
        <p className="text-sm text-slate-400 font-medium">Monitoring regional health metrics</p>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar px-1">
        <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-2xl border border-emerald-50 shadow-sm min-w-max">
          <Filter size={14} className="text-emerald-500" />
          <select 
            className="text-xs font-black text-slate-600 bg-transparent outline-none uppercase tracking-tighter"
            value={filterScheme}
            onChange={(e) => setFilterScheme(e.target.value)}
          >
            <option value="ALL">All Schemes</option>
            {GOVT_SCHEMES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-3 rounded-2xl border border-emerald-50 shadow-sm min-w-max">
          <MapIcon size={14} className="text-emerald-500" />
          <select 
            className="text-xs font-black text-slate-600 bg-transparent outline-none uppercase tracking-tighter"
            value={filterRegion}
            onChange={(e) => setFilterRegion(e.target.value)}
          >
            <option value="ALL">All Regions</option>
            <option value="ROH">Rohini</option>
            <option value="DWA">Dwarka</option>
            <option value="SAK">Saket</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 px-1">
        <div className="bg-emerald-500 rounded-[2.5rem] p-6 text-white shadow-xl shadow-emerald-100 relative overflow-hidden">
          <ShieldCheck className="absolute -right-4 -bottom-4 opacity-10 w-24 h-24 rotate-12" />
          <div className="text-3xl font-black mb-1">84%</div>
          <div className="text-[10px] font-black uppercase opacity-80 tracking-widest">ANC Target</div>
        </div>
        <div className="bg-sky-500 rounded-[2.5rem] p-6 text-white shadow-xl shadow-sky-100 relative overflow-hidden">
          <Baby className="absolute -right-4 -bottom-4 opacity-10 w-24 h-24 -rotate-12" />
          <div className="text-3xl font-black mb-1">91%</div>
          <div className="text-[10px] font-black uppercase opacity-80 tracking-widest">Vaccination</div>
        </div>
      </div>

      <section className="px-1">
        <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-widest">
          <Activity size={18} className="text-emerald-500" />
          Vaccination Trends
        </h3>
        <Card className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={KPI_DATA.vaccinationRates}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0fdf4" />
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 700}} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} unit="%" tick={{fill: '#94a3b8'}} />
              <Tooltip cursor={{fill: '#f0fdfa'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
              <Bar dataKey="rate" fill="#10b981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-8 px-1">
        <div>
          <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-widest">
            <PieChartIcon size={18} className="text-sky-500" />
            Nutritional Balance
          </h3>
          <Card className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={KPI_DATA.nutritionalStatus} 
                  innerRadius={70} 
                  outerRadius={95} 
                  paddingAngle={8} 
                  dataKey="value"
                  stroke="none"
                >
                  {KPI_DATA.nutritionalStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', paddingTop: '20px'}} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div>
          <h3 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-widest">
            <MapIcon size={18} className="text-teal-500" />
            Regional Intensity
          </h3>
          <Card className="p-6">
             <div className="relative w-full aspect-square bg-[#F0FDF9] rounded-[2rem] overflow-hidden flex items-center justify-center border border-emerald-50">
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <path d="M10,10 L40,30 L20,70 L80,90 L90,40 L60,10 Z" fill="#0d9488" />
                  </svg>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full h-full p-6 relative z-10">
                  {KPI_DATA.regionalData.map(reg => (
                    <div 
                      key={reg.id} 
                      className="flex flex-col items-center justify-center rounded-3xl border border-white shadow-sm transition-transform hover:scale-105"
                      style={{ backgroundColor: `${reg.color}15` }}
                    >
                      <div className="text-[10px] font-black uppercase tracking-tighter" style={{ color: reg.color }}>{reg.name}</div>
                      <div className="text-xl font-black text-slate-800">{reg.count}</div>
                    </div>
                  ))}
                </div>
             </div>
             <div className="flex justify-between text-[9px] font-black text-emerald-300 uppercase tracking-[0.2em] px-2 mt-6">
               <span>Optimal</span>
               <span>Priority Area</span>
             </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

const MaternalDashboard: React.FC = () => {
  return (
    <div className="space-y-8 pb-24 pt-4">
      <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Health Hub</h1>
          <p className="text-sm text-emerald-500 font-bold">Your Wellness Journey</p>
        </div>
        <button className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-emerald-50 flex items-center justify-center relative active:scale-95 transition-all">
          <Bell size={22} className="text-slate-400" />
          <span className="absolute top-3 right-3 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 px-1">
        <Card className="bg-gradient-to-br from-emerald-400 to-emerald-600 border-none p-6 text-white shadow-xl shadow-emerald-100">
          <Heart className="opacity-40 mb-3" size={28} strokeWidth={3} />
          <div className="text-3xl font-black leading-none mb-1">2nd</div>
          <div className="text-[10px] font-black uppercase tracking-widest opacity-80">Trimester</div>
        </Card>
        <Card className="bg-gradient-to-br from-sky-400 to-sky-600 border-none p-6 text-white shadow-xl shadow-sky-100">
          <ShieldCheck className="opacity-40 mb-3" size={28} strokeWidth={3} />
          <div className="text-3xl font-black leading-none mb-1">Safe</div>
          <div className="text-[10px] font-black uppercase tracking-widest opacity-80">Health Rank</div>
        </Card>
      </div>

      <section className="px-1">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">Next Actions</h2>
          <button className="text-emerald-600 text-[10px] font-black uppercase tracking-wider">Timeline</button>
        </div>
        <Card className="flex items-center gap-5 bg-white border-emerald-50 p-6 group hover:border-emerald-200">
          <div className="w-14 h-14 bg-emerald-50 rounded-[1.25rem] flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all">
            <Activity size={28} />
          </div>
          <div className="flex-1">
            <h3 className="font-black text-slate-800 text-base">ANC Visit</h3>
            <p className="text-xs text-slate-400 font-bold">May 25 • City Health Center</p>
          </div>
          <ChevronRight size={20} className="text-emerald-200" />
        </Card>
      </section>

      <section className="px-1">
        <h2 className="text-sm font-black text-slate-800 mb-4 uppercase tracking-widest flex items-center gap-2">
           <Activity size={18} className="text-sky-500" />
           Vitality Status
        </h2>
        <Card className="h-56 p-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[
              { name: 'Jan', val: 62 },
              { name: 'Feb', val: 64 },
              { name: 'Mar', val: 66 },
              { name: 'Apr', val: 67 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f9ff" />
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 700}} />
              <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Line type="monotone" dataKey="val" stroke="#0ea5e9" strokeWidth={5} dot={{ r: 6, fill: '#0ea5e9', stroke: '#fff', strokeWidth: 3 }} activeDot={{ r: 8, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4">Growth Pattern: Stable</p>
      </section>
    </div>
  );
};

const BeneficiaryList: React.FC<{ beneficiaries: Beneficiary[] }> = ({ beneficiaries }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const filtered = beneficiaries.filter(b => 
    b.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.id.includes(searchTerm)
  );

  return (
    <div className="space-y-6 pb-24 pt-4 px-1">
      <div className="flex items-center gap-4 bg-white p-4 rounded-[1.75rem] shadow-sm border border-emerald-50 mb-8 focus-within:border-emerald-300 transition-all">
        <Search size={22} className="text-emerald-300" />
        <input 
          type="text" 
          placeholder="Find beneficiary..." 
          className="flex-1 text-sm font-bold outline-none bg-transparent placeholder:text-slate-300"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="flex justify-between items-center px-2 mb-4">
        <h2 className="text-xl font-black text-slate-900 tracking-tight">Active Roster</h2>
        <button className="flex items-center gap-2 text-emerald-600 font-black text-xs uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-full active:scale-95 transition-all">
          <PlusCircle size={16} />
          New
        </button>
      </div>

      <div className="space-y-4">
        {filtered.map(b => (
          <Card 
            key={b.id} 
            className="flex items-center gap-5 p-5 group"
            onClick={() => navigate(`/beneficiary/${b.id}`)}
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black transition-all ${
              b.type === BeneficiaryType.MOTHER ? 'bg-emerald-50 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white' : 'bg-sky-50 text-sky-500 group-hover:bg-sky-500 group-hover:text-white'
            }`}>
              {b.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-black text-slate-800 truncate text-base">{b.name}</h3>
                <Badge type={b.type} />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">{b.location} • ID: {b.id.slice(-6)}</p>
            </div>
            <ChevronRight size={20} className="text-slate-200 group-hover:text-emerald-500 transition-colors" />
          </Card>
        ))}
        {filtered.length === 0 && (
            <div className="text-center py-20">
                <p className="text-slate-300 font-bold uppercase tracking-widest text-sm italic">No Records Found</p>
            </div>
        )}
      </div>
    </div>
  );
};

const BeneficiaryDetail: React.FC<{ id?: string, beneficiaries: Beneficiary[] }> = ({ id: propsId, beneficiaries }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const id = propsId || location.pathname.split('/').pop();
  const beneficiary = beneficiaries.find(b => b.id === id);

  if (!beneficiary) return <div className="p-10 text-center font-black text-slate-300 uppercase">Profile Not Found</div>;

  return (
    <div className="space-y-8 pb-24 pt-4 px-1">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 text-xs font-black uppercase tracking-widest hover:text-emerald-500 transition-colors">
        <ArrowLeft size={18} /> Return
      </button>

      <div className="flex items-center gap-6 bg-white p-6 rounded-[2.5rem] border border-emerald-50 shadow-sm">
         <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl font-black shadow-inner ${
              beneficiary.type === BeneficiaryType.MOTHER ? 'bg-emerald-50 text-emerald-500' : 'bg-sky-50 text-sky-500'
            }`}>
              {beneficiary.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{beneficiary.name}</h1>
                <Badge type={beneficiary.type} />
              </div>
              <p className="text-xs text-slate-400 font-bold flex items-center gap-1 uppercase tracking-wider">
                  <MapPin size={12} className="text-emerald-300" /> {beneficiary.location}
              </p>
            </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-emerald-50/50 p-4 rounded-3xl text-center border border-emerald-50">
          <div className="text-[9px] uppercase text-emerald-600 font-black mb-1 tracking-widest">Mass</div>
          <div className="text-base font-black text-slate-800">{beneficiary.metrics[beneficiary.metrics.length - 1]?.weight || '--'}<span className="text-[10px] ml-0.5 opacity-50">kg</span></div>
        </div>
        <div className="bg-sky-50/50 p-4 rounded-3xl text-center border border-sky-50">
          <div className="text-[9px] uppercase text-sky-600 font-black mb-1 tracking-widest">Age</div>
          <div className="text-base font-black text-slate-800">{beneficiary.age}<span className="text-[10px] ml-0.5 opacity-50">yr</span></div>
        </div>
        <div className="bg-emerald-50/50 p-4 rounded-3xl text-center border border-emerald-50">
          <div className="text-[9px] uppercase text-emerald-600 font-black mb-1 tracking-widest">Active</div>
          <div className="text-base font-black text-slate-800">{beneficiary.schemes.length}<span className="text-[10px] ml-0.5 opacity-50">pgm</span></div>
        </div>
      </div>

      <section>
        <h3 className="text-xs font-black text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-widest">
          <Activity size={18} className="text-teal-500" />
          Growth Metric
        </h3>
        <Card className="h-56">
           <ResponsiveContainer width="100%" height="100%">
            <LineChart data={beneficiary.metrics}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0fdf4" />
              <XAxis dataKey="date" fontSize={9} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 800}} />
              <YAxis fontSize={9} width={25} axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', fontSize: '11px', fontWeight: 800 }}
              />
              <Line type="monotone" dataKey="weight" stroke="#059669" strokeWidth={4} dot={{ r: 5, fill: '#059669', stroke: '#fff', strokeWidth: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </section>

      <section>
        <h3 className="text-xs font-black text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-widest">
          <ShieldCheck size={18} className="text-emerald-500" />
          Vaccination Log
        </h3>
        <div className="space-y-3">
          {beneficiary.immunizations.length > 0 ? beneficiary.immunizations.map(v => (
            <div key={v.id} className="bg-white p-5 rounded-3xl border border-emerald-50 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-4">
                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${v.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-500' : 'bg-orange-50 text-orange-400'}`}>
                    <Activity size={18} />
                 </div>
                 <div>
                    <p className="text-sm font-black text-slate-800">{v.vaccineName}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Due: {v.dueDate}</p>
                 </div>
              </div>
              <div className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                v.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
              }`}>
                {v.status}
              </div>
            </div>
          )) : (
            <div className="bg-white/50 p-10 rounded-[2rem] border border-dashed border-emerald-100 text-center">
                <p className="text-xs text-slate-300 font-bold uppercase tracking-[0.2em]">No Immunization Records</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const AIAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([
    { role: 'bot', text: 'Namaste! I am your AI Health Companion. Ask me anything about your wellness, government schemes, or child care tips.' }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const botResponse = await getHealthAdvice(userMsg);
    setMessages(prev => [...prev, { role: 'bot', text: botResponse || "I am currently unable to answer. Please try again soon." }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] pb-24 pt-4 px-1">
      <div className="flex-1 overflow-y-auto space-y-6 mb-4 pr-1 no-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`max-w-[88%] p-5 rounded-[2rem] text-sm leading-relaxed font-medium shadow-sm ${
              m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none shadow-emerald-100' : 'bg-white text-slate-700 border border-emerald-50 rounded-tl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-5 rounded-[2rem] rounded-tl-none border border-emerald-50 flex items-center gap-3">
               <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-225"></div>
               </div>
               <span className="text-[10px] font-black uppercase text-slate-300 tracking-widest">Assistant Thinking</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 items-center bg-white p-3 rounded-[2rem] border border-emerald-100 shadow-xl shadow-emerald-50 sticky bottom-2 transition-all focus-within:ring-4 focus-within:ring-emerald-50">
        <input 
          type="text" 
          placeholder="Ask a health question..." 
          className="flex-1 px-4 py-3 text-sm font-bold outline-none placeholder:text-slate-300"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        />
        <button 
          onClick={handleSend}
          className="w-12 h-12 bg-emerald-600 text-white rounded-2xl active:scale-90 transition-all flex items-center justify-center shadow-lg shadow-emerald-100"
        >
          <Sparkles size={20} />
        </button>
      </div>
    </div>
  );
};

const EducationHub: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{text: string, sources: any[]} | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery) return;
    setIsSearching(true);
    const results = await searchGovtSchemes(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  return (
    <div className="space-y-8 pb-24 pt-4 px-1">
      <div className="px-1">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-none mb-1">Knowledge Hub</h1>
        <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Guidance & Schemes</p>
      </div>

      <div className="flex gap-3 mb-8">
        <div className="flex-1 flex items-center gap-3 bg-white px-5 py-4 rounded-[1.75rem] border border-emerald-50 shadow-sm transition-all focus-within:border-emerald-300">
          <Search size={20} className="text-emerald-300" />
          <input 
            type="text" 
            placeholder="Scheme info search..." 
            className="flex-1 text-sm font-bold outline-none placeholder:text-slate-300"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          onClick={handleSearch}
          disabled={isSearching}
          className="bg-slate-900 text-white px-6 py-4 rounded-[1.75rem] text-xs font-black uppercase tracking-widest disabled:opacity-50 active:scale-95 transition-all shadow-lg shadow-slate-200"
        >
          {isSearching ? '...' : 'Go'}
        </button>
      </div>

      {searchResults && (
        <Card className="bg-[#F0FDF9] border-emerald-100 p-8">
          <h3 className="text-xs font-black text-emerald-700 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <Sparkles size={14} /> AI Verified Info
          </h3>
          <div className="text-sm text-slate-700 font-medium whitespace-pre-wrap leading-relaxed mb-6 italic">
            {searchResults.text}
          </div>
          {searchResults.sources.length > 0 && (
            <div className="pt-6 border-t border-emerald-100">
              <p className="text-[10px] font-black text-emerald-300 uppercase mb-3 tracking-widest">External Sources:</p>
              <div className="flex flex-wrap gap-2">
                {searchResults.sources.map((s: any, idx: number) => (
                  <a 
                    key={idx} 
                    href={s.web?.uri} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-[10px] font-bold bg-white text-emerald-600 px-4 py-2 rounded-full border border-emerald-100 truncate max-w-[160px] shadow-sm hover:border-emerald-300"
                  >
                    {s.web?.title || 'Gov Portal'}
                  </a>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      <section className="space-y-6 px-1">
        <h2 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em] mb-2">Primary Assistance</h2>
        <div className="space-y-4">
          {GOVT_SCHEMES.map(scheme => (
            <Card key={scheme.id} className="p-8 group hover:border-emerald-200">
              <h3 className="font-black text-slate-800 text-xl mb-1">{scheme.name}</h3>
              <p className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.15em] mb-4">{scheme.description}</p>
              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div>
                  <div className="text-[9px] font-black uppercase text-slate-300 tracking-widest mb-1">Who can apply?</div>
                  <p className="text-xs text-slate-600 font-bold leading-relaxed">{scheme.eligibility}</p>
                </div>
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-50">
                  <div className="text-[9px] font-black uppercase text-sky-400 tracking-widest mb-1">Key Benefit</div>
                  <p className="text-xs text-sky-700 font-black leading-relaxed">{scheme.benefits}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

// --- App Shell ---

const App: React.FC = () => {
  const { user, login, logout, register, registeredBeneficiaries } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <AuthPage 
        onLogin={(role, creds) => login(role, creds)} 
        onRegister={(details) => register(details)} 
      />
    );
  }

  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <div className="min-h-screen bg-[#F8FBFA] flex flex-col max-w-md mx-auto relative shadow-[0_0_100px_rgba(0,0,0,0.05)] border-x border-slate-50">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl px-7 py-5 flex items-center justify-between border-b border-emerald-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-100">M</div>
          <span className="font-black text-slate-900 tracking-tighter text-lg">MCH Monitor</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-10 h-10 rounded-2xl bg-white border border-emerald-50 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all active:scale-95 shadow-sm"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 px-7 pt-4 overflow-x-hidden no-scrollbar">
        <Routes>
          {isAdmin ? (
            <>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/list" element={<BeneficiaryList beneficiaries={registeredBeneficiaries} />} />
              <Route path="/beneficiary/:id" element={<BeneficiaryDetail beneficiaries={registeredBeneficiaries} />} />
              <Route path="/ai" element={<AIAssistant />} />
              <Route path="/education" element={<EducationHub />} />
            </>
          ) : (
            <>
              <Route path="/" element={<MaternalDashboard />} />
              <Route path="/list" element={<Navigate to="/" replace />} />
              <Route path="/ai" element={<AIAssistant />} />
              <Route path="/education" element={<EducationHub />} />
              <Route path="/beneficiary/:id" element={<BeneficiaryDetail id={user.beneficiaryId} beneficiaries={registeredBeneficiaries} />} />
            </>
          )}
        </Routes>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 backdrop-blur-2xl border-t border-emerald-50 flex justify-around items-center py-5 px-4 safe-area-bottom z-40 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
        <NavLink to="/" className={({ isActive }) => `flex flex-col items-center transition-all ${isActive ? 'text-emerald-600 scale-110' : 'text-slate-300 hover:text-emerald-300'}`}>
          {isAdmin ? <LayoutDashboard size={24} strokeWidth={2.5} /> : <Home size={24} strokeWidth={2.5} />}
          <span className="text-[9px] mt-1.5 font-black uppercase tracking-widest">{isAdmin ? 'Dashboard' : 'Home'}</span>
        </NavLink>
        <NavLink to={isAdmin ? "/list" : `/beneficiary/${user.beneficiaryId}`} className={({ isActive }) => `flex flex-col items-center transition-all ${isActive ? 'text-emerald-600 scale-110' : 'text-slate-300 hover:text-emerald-300'}`}>
          {isAdmin ? <Users size={24} strokeWidth={2.5} /> : <Activity size={24} strokeWidth={2.5} />}
          <span className="text-[9px] mt-1.5 font-black uppercase tracking-widest">{isAdmin ? 'Roster' : 'Health'}</span>
        </NavLink>
        <NavLink to="/ai" className={({ isActive }) => `flex flex-col items-center transition-all relative ${isActive ? 'text-emerald-600' : 'text-slate-300'}`}>
          {({ isActive }) => (
            <>
              <div className={`w-16 h-16 rounded-[1.75rem] -mt-12 flex items-center justify-center shadow-xl transition-all active:scale-90 border-4 border-[#F8FBFA] ${isActive ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-white text-slate-300 shadow-slate-100'}`}>
                <MessageSquare size={28} strokeWidth={2.5} />
              </div>
              <span className="text-[9px] mt-1.5 font-black uppercase tracking-widest">Companion</span>
            </>
          )}
        </NavLink>
        <NavLink to="/education" className={({ isActive }) => `flex flex-col items-center transition-all ${isActive ? 'text-emerald-600 scale-110' : 'text-slate-300 hover:text-emerald-300'}`}>
          <BookOpen size={24} strokeWidth={2.5} />
          <span className="text-[9px] mt-1.5 font-black uppercase tracking-widest">Learn</span>
        </NavLink>
        <button className="flex flex-col items-center text-slate-300 hover:text-emerald-300 transition-colors">
          <Bell size={24} strokeWidth={2.5} />
          <span className="text-[9px] mt-1.5 font-black uppercase tracking-widest">Alerts</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
