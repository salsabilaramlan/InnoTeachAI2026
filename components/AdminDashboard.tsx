import React, { useEffect, useState } from 'react';
import { ApplicantData } from '../types';
import { 
  BarChart, 
  Users, 
  CheckCircle, 
  Cpu, 
  Download, 
  Search, 
  LogOut,
  PieChart,
  List,
  LayoutGrid,
  Link as LinkIcon
} from 'lucide-react';

interface AdminDashboardProps {
  scriptUrl: string;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ scriptUrl, onLogout }) => {
  const [data, setData] = useState<ApplicantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'analytics' | 'list'>('analytics');

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(scriptUrl);
      const json = await response.json();
      // Google script returns an array of objects based on headers
      setData(json);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Gagal memuat turun data. Pastikan Google Script deployment betul.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple hardcoded password for demonstration
    if (password === 'admin123') {
      setIsAuthenticated(true);
    } else {
      alert("Kata laluan salah!");
    }
  };

  // Analysis Logic
  const stats = {
    total: data.length,
    confirmed: data.filter(d => d.Confirmed === 'Ya').length,
    digitalInterest: data.filter(d => d.DigitalInterest === 'Ya').length,
    experienceBreakdown: data.reduce((acc: any, curr) => {
      acc[curr.Experience] = (acc[curr.Experience] || 0) + 1;
      return acc;
    }, {}),
    optionBreakdown: data.reduce((acc: any, curr) => {
      const opt = curr.Option || 'Lain-lain';
      acc[opt] = (acc[opt] || 0) + 1;
      return acc;
    }, {})
  };

  const filteredData = data.filter(item => 
    item.FullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.SchoolName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-4 animate-slide-up">
        <div className="bg-cyber-dark border border-gray-700 p-8 rounded-2xl w-full max-w-md shadow-2xl">
           <h2 className="text-2xl font-orbitron text-white mb-6 text-center">ADMIN ACCESS</h2>
           <form onSubmit={handleLogin} className="space-y-4">
             <input 
               type="password" 
               value={password}
               onChange={(e) => setPassword(e.target.value)}
               placeholder="Kata Laluan"
               className="w-full bg-black/50 border border-gray-600 rounded-lg p-3 text-white focus:border-cyber-primary outline-none"
             />
             <button type="submit" className="w-full bg-cyber-primary text-black font-bold py-3 rounded-lg hover:bg-white transition-colors">
               LOGIN
             </button>
           </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 animate-slide-up pb-20 relative">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-3xl font-orbitron text-white">ADMIN DASHBOARD</h1>
          <p className="text-cyber-primary text-sm tracking-widest">SISTEM PENDAFTARAN INNOTEACH AI</p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchData} className="px-4 py-2 bg-gray-800 rounded-lg text-white hover:bg-gray-700 text-sm flex items-center gap-2">
            <LayoutGrid className="w-4 h-4" /> Refresh
          </button>
          <button onClick={onLogout} className="px-4 py-2 bg-red-900/50 border border-red-500 rounded-lg text-red-200 hover:bg-red-900 text-sm flex items-center gap-2">
            <LogOut className="w-4 h-4" /> Exit
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-cyber-primary animate-pulse">Memuat turun data dari cakerawala...</div>
      ) : error ? (
        <div className="text-center py-20 text-red-500">{error}</div>
      ) : (
        <>
          {/* Tabs Navigation */}
          <div className="flex gap-4 mb-8">
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-lg border-b-2 transition-all font-orbitron tracking-wider
                ${activeTab === 'analytics' 
                  ? 'border-cyber-primary text-cyber-primary bg-white/5' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              <PieChart className="w-5 h-5" /> ANALISIS DATA
            </button>
            <button 
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-2 px-6 py-3 rounded-t-lg border-b-2 transition-all font-orbitron tracking-wider
                ${activeTab === 'list' 
                  ? 'border-cyber-primary text-cyber-primary bg-white/5' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              <List className="w-5 h-5" /> SENARAI PESERTA
            </button>
          </div>

          {/* Tab Content: Analytics */}
          {activeTab === 'analytics' && (
            <div className="animate-slide-up space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-cyber-dark/80 border border-gray-700 p-6 rounded-xl hover:border-cyber-primary transition-colors">
                  <div className="flex items-center gap-3 mb-2 text-gray-400">
                    <Users className="w-5 h-5 text-cyber-primary" /> Total Pendaftaran
                  </div>
                  <p className="text-4xl font-bold text-white">{stats.total}</p>
                </div>
                <div className="bg-cyber-dark/80 border border-gray-700 p-6 rounded-xl hover:border-green-400 transition-colors">
                  <div className="flex items-center gap-3 mb-2 text-gray-400">
                    <CheckCircle className="w-5 h-5 text-green-400" /> Disahkan Jawatan
                  </div>
                  <p className="text-4xl font-bold text-white">{stats.confirmed}</p>
                </div>
                <div className="bg-cyber-dark/80 border border-gray-700 p-6 rounded-xl hover:border-cyber-secondary transition-colors">
                  <div className="flex items-center gap-3 mb-2 text-gray-400">
                    <Cpu className="w-5 h-5 text-cyber-secondary" /> Minat Digital
                  </div>
                  <p className="text-4xl font-bold text-white">{stats.digitalInterest}</p>
                </div>
                <div className="bg-cyber-dark/80 border border-gray-700 p-6 rounded-xl relative overflow-hidden hover:border-cyber-accent transition-colors">
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2 text-gray-400">
                      <BarChart className="w-5 h-5 text-cyber-accent" /> Target (3-5 Thn)
                    </div>
                    <p className="text-4xl font-bold text-white">
                        {stats.experienceBreakdown['3-5'] || 0}
                        <span className="text-lg text-gray-500 font-normal ml-2">/ {stats.total}</span>
                    </p>
                  </div>
                  {/* Tiny bar chart viz */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800">
                      <div className="h-full bg-cyber-accent" style={{width: `${((stats.experienceBreakdown['3-5'] || 0) / stats.total) * 100}%`}}></div>
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Opsyen Breakdown */}
                <div className="bg-black/40 border border-gray-800 p-6 rounded-xl">
                  <h3 className="text-cyber-primary font-bold mb-6 uppercase text-sm flex items-center gap-2">
                    <PieChart className="w-4 h-4" /> Pecahan Mengikut Opsyen
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(stats.optionBreakdown).map(([key, val]: any) => (
                      <div key={key}>
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-gray-300 font-bold">{key}</span>
                          <span className="text-white font-bold">{val} guru</span>
                        </div>
                        <div className="h-3 w-full bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-cyber-primary to-cyber-secondary" style={{width: `${(val / stats.total) * 100}%`}}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Experience Breakdown */}
                <div className="bg-black/40 border border-gray-800 p-6 rounded-xl">
                  <h3 className="text-cyber-primary font-bold mb-6 uppercase text-sm flex items-center gap-2">
                    <BarChart className="w-4 h-4" /> Pecahan Pengalaman Mengajar
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(stats.experienceBreakdown).map(([key, val]: any) => (
                      <div key={key}>
                        <div className="flex justify-between text-xs mb-2">
                          <span className="text-gray-300 font-bold">
                            {key === '3-5' ? '3-5 Tahun (Target Utama)' : key === '0-2' ? 'Kurang 3 Tahun' : 'Lebih 5 Tahun'}
                          </span>
                          <span className="text-white font-bold">{val} guru</span>
                        </div>
                        <div className="h-3 w-full bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${key === '3-5' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-gray-600'}`} 
                            style={{width: `${(val / stats.total) * 100}%`}}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: List */}
          {activeTab === 'list' && (
            <div className="animate-slide-up bg-black/40 border border-gray-800 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-800 flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-900/30">
                <h3 className="text-white font-orbitron">Pangkalan Data Penuh</h3>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                  <input 
                    type="text" 
                    placeholder="Cari nama, sekolah atau opsyen..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-black border border-gray-700 rounded-full py-2 pl-9 pr-4 text-sm text-white focus:border-cyber-primary outline-none focus:ring-1 focus:ring-cyber-primary transition-all"
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                  <thead className="text-xs text-cyber-primary uppercase bg-gray-900/50 sticky top-0">
                    <tr>
                      <th className="px-6 py-4">Nama / Sekolah</th>
                      <th className="px-6 py-4">Hubungan</th>
                      <th className="px-6 py-4">Profil Guru</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-center">Avatar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {filteredData.length > 0 ? filteredData.map((row, index) => (
                      <tr key={index} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-white font-bold text-base">{row.FullName}</div>
                          <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">{row.SchoolName}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <span className="text-gray-300">{row.Phone}</span>
                            <span className="text-xs text-gray-500">{row.Email}</span>
                            <span className="text-xs text-gray-600 font-mono">{row.ICNumber}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="mb-1 text-cyber-primary">{row.Option}</div>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${row.Experience === '3-5' ? 'bg-green-900/30 text-green-400 border-green-900' : 'bg-gray-800 border-gray-700 text-gray-400'}`}>
                            {row.Experience} Tahun
                          </span>
                        </td>
                         <td className="px-6 py-4 text-center space-y-2">
                          <div className="flex justify-center" title="Minat Digital">
                             {row.DigitalInterest === 'Ya' ? <Cpu className="w-4 h-4 text-cyber-secondary" /> : <span className="w-4 h-4 block bg-gray-800 rounded-full"></span>}
                          </div>
                          <div className="flex justify-center" title="Disahkan Jawatan">
                             {row.Confirmed === 'Ya' ? <CheckCircle className="w-4 h-4 text-green-500" /> : <span className="w-4 h-4 block bg-gray-800 rounded-full"></span>}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {row.AvatarUrl && row.AvatarUrl.startsWith("http") ? (
                             <a href={row.AvatarUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-8 h-8 rounded bg-cyber-primary/20 hover:bg-cyber-primary text-cyber-primary hover:text-black transition-colors">
                               <LinkIcon className="w-4 h-4" />
                             </a>
                          ) : (
                            <span className="text-gray-700">-</span>
                          )}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="text-center py-12 text-gray-600">
                          <p className="mb-2">Tiada data dijumpai.</p>
                          <button onClick={() => setSearchTerm('')} className="text-cyber-primary text-xs hover:underline">Kosongkan Carian</button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-gray-800 bg-gray-900/30 text-xs text-gray-500 flex justify-between">
                <span>Jumlah: {filteredData.length} rekod</span>
                <span>Data dikemaskini secara real-time dari Google Sheets</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;