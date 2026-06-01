import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Building, DollarSign, FileText, LogOut, Trash2, Edit } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('user') || null);
  const [currentPage, setCurrentPage] = useState('Employee');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false); // Ifasha guhindura ifomu (Login / Register)
  
  // Data States
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportFilter, setReportFilter] = useState('monthly');

  // Form States
  const [deptForm, setDeptForm] = useState({ departmentCode: '', departmentName: '' });
  const [empForm, setEmpForm] = useState({ employeeNumber: '', firstName: '', lastName: '', address: '', position: '', telephone: '', gender: 'Male', hiredDate: '', departmentCode: '' });
  const [salForm, setSalForm] = useState({ salaryId: null, employeeNumber: '', grossSalary: '', totalDeduction: '', monthOfPayment: 'January' });
  const [isEditingSalary, setIsEditingSalary] = useState(false);

  useEffect(() => {
    if (user) {
      fetchDepartments();
      fetchEmployees();
      fetchSalaries();
      fetchReports();
    }
  }, [user, reportFilter]);

  const fetchDepartments = async () => { const res = await axios.get(`${API_URL}/departments`); setDepartments(res.data); };
  const fetchEmployees = async () => { const res = await axios.get(`${API_URL}/employees`); setEmployees(res.data); };
  const fetchSalaries = async () => { const res = await axios.get(`${API_URL}/salaries`); setSalaries(res.data); };
  const fetchReports = async () => { const res = await axios.get(`${API_URL}/reports?filter=${reportFilter}`); setReports(res.data); };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/login`, { username, password });
      localStorage.setItem('user', res.data.user);
      setUser(res.data.user);
      setUsername('');
      setPassword('');
    } catch (err) { 
      alert(err.response?.data?.message || 'Umu-username cyangwa Password ntabwo bbyo!'); 
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/register`, { username, password });
      alert(res.data.message);
      setIsRegistering(false); // Subira kuri Login form nyuma yo kwiyandikisha
    } catch (err) {
      alert(err.response?.data?.message || 'Gufungura konti byananditswe!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  // Form Submission Handlers
  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    await axios.post(`${API_URL}/departments`, deptForm);
    alert('Department Saved Successfully');
    setDeptForm({ departmentCode: '', departmentName: '' });
    fetchDepartments();
  };

  const handleEmpSubmit = async (e) => {
    e.preventDefault();
    await axios.post(`${API_URL}/employees`, empForm);
    alert('Employee Saved Successfully');
    fetchEmployees();
  };

  const handleSalarySubmit = async (e) => {
    e.preventDefault();
    if (isEditingSalary) {
      await axios.put(`${API_URL}/salaries/${salForm.salaryId}`, salForm);
      setIsEditingSalary(false);
    } else {
      await axios.post(`${API_URL}/salaries`, salForm);
    }
    setSalForm({ salaryId: null, employeeNumber: '', grossSalary: '', totalDeduction: '', monthOfPayment: 'January' });
    fetchSalaries();
  };

  const handleDeleteSalary = async (id) => {
    if (window.confirm("Are you sure you want to delete this salary record?")) {
      await axios.delete(`${API_URL}/salaries/${id}`);
      fetchSalaries();
    }
  };

  // --- LOGIN & REGISTER VIEW ---
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
            {isRegistering ? "PayMaster Create Account" : "PayMaster Ltd Login"}
          </h2>
          
          <form onSubmit={isRegistering ? handleRegister : handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">Username</label>
              <input type="text" className="w-full p-2 border rounded" value={username} onChange={e => setUsername(e.target.value)} required />
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Password</label>
              <input type="password" className="w-full p-2 border rounded" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded font-bold hover:bg-blue-700">
              {isRegistering ? "Sign Up" : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button 
              onClick={() => { setIsRegistering(!isRegistering); setUsername(''); setPassword(''); }} 
              className="text-sm text-blue-500 hover:underline"
            >
              {isRegistering ? "Ufite konti isanzwe? Injira hano (Login)" : "Nta konti ufite? Fungura nshya hano (Create Account)"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Navigation Sidebar menu bar */}
      <nav className="w-full md:w-64 bg-slate-800 text-white flex flex-col p-4 space-y-2">
        <h1 className="text-xl font-bold tracking-wider border-b border-gray-700 pb-4 mb-4 text-center md:text-left">PayMaster Admin</h1>
        <button onClick={() => setCurrentPage('Employee')} className={`flex items-center gap-2 p-2 rounded transition ${currentPage==='Employee'?'bg-blue-600': 'hover:bg-slate-700'}`}><Users size={20}/> Employee</button>
        <button onClick={() => setCurrentPage('Department')} className={`flex items-center gap-2 p-2 rounded transition ${currentPage==='Department'?'bg-blue-600': 'hover:bg-slate-700'}`}><Building size={20}/> Department</button>
        <button onClick={() => setCurrentPage('Salary')} className={`flex items-center gap-2 p-2 rounded transition ${currentPage==='Salary'?'bg-blue-600': 'hover:bg-slate-700'}`}><DollarSign size={20}/> Salary</button>
        <button onClick={() => setCurrentPage('Reports')} className={`flex items-center gap-2 p-2 rounded transition ${currentPage==='Reports'?'bg-blue-600': 'hover:bg-slate-700'}`}><FileText size={20}/> Reports</button>
        <button onClick={handleLogout} className="flex items-center gap-2 p-2 mt-auto rounded bg-red-600 hover:bg-red-700 text-white transition"><LogOut size={20}/> Logout</button>
      </nav>

      {/* Main Container Workspace */}
      <main className="flex-1 p-6 overflow-x-auto">
        {currentPage === 'Employee' && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Register New Employee</h2>
            <form onSubmit={handleEmpSubmit} className="bg-white p-6 rounded-lg shadow grid grid-cols-1 md:grid-cols-2 gap-4">
              <input placeholder="Employee Number" className="p-2 border rounded" value={empForm.employeeNumber} onChange={e=>setEmpForm({...empForm, employeeNumber: e.target.value})} required />
              <input placeholder="First Name" className="p-2 border rounded" value={empForm.firstName} onChange={e=>setEmpForm({...empForm, firstName: e.target.value})} required />
              <input placeholder="Last Name" className="p-2 border rounded" value={empForm.lastName} onChange={e=>setEmpForm({...empForm, lastName: e.target.value})} required />
              <input placeholder="Address" className="p-2 border rounded" value={empForm.address} onChange={e=>setEmpForm({...empForm, address: e.target.value})} required />
              <input placeholder="Position" className="p-2 border rounded" value={empForm.position} onChange={e=>setEmpForm({...empForm, position: e.target.value})} required />
              <input placeholder="Telephone" className="p-2 border rounded" value={empForm.telephone} onChange={e=>setEmpForm({...empForm, telephone: e.target.value})} required />
              <select className="p-2 border rounded" value={empForm.gender} onChange={e=>setEmpForm({...empForm, gender: e.target.value})}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <input type="date" className="p-2 border rounded" value={empForm.hiredDate} onChange={e=>setEmpForm({...empForm, hiredDate: e.target.value})} required />
              <select className="p-2 border rounded col-span-1 md:col-span-2" value={empForm.departmentCode} onChange={e=>setEmpForm({...empForm, departmentCode: e.target.value})} required>
                <option value="">-- Select Department --</option>
                {departments.map(d => <option key={d.departmentCode} value={d.departmentCode}>{d.departmentName}</option>)}
              </select>
              <button type="submit" className="bg-green-600 text-white font-bold p-2 rounded hover:bg-green-700 md:col-span-2">Save Employee</button>
            </form>
          </div>
        )}

        {currentPage === 'Department' && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Register New Department</h2>
            <form onSubmit={handleDeptSubmit} className="bg-white p-6 rounded-lg shadow flex flex-col gap-4 max-w-md">
              <input placeholder="Department Code" className="p-2 border rounded" value={deptForm.departmentCode} onChange={e=>setDeptForm({...deptForm, departmentCode: e.target.value})} required />
              <input placeholder="Department Name" className="p-2 border rounded" value={deptForm.departmentName} onChange={e=>setDeptForm({...deptForm, departmentName: e.target.value})} required />
              <button type="submit" className="bg-green-600 text-white font-bold p-2 rounded hover:bg-green-700">Save Department</button>
            </form>
          </div>
        )}

        {currentPage === 'Salary' && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">{isEditingSalary ? "Modify Salary Record" : "Process New Salary"}</h2>
            <form onSubmit={handleSalarySubmit} className="bg-white p-6 rounded-lg shadow grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {!isEditingSalary && (
                <select className="p-2 border rounded col-span-1 md:col-span-2" value={salForm.employeeNumber} onChange={e=>setSalForm({...salForm, employeeNumber: e.target.value})} required>
                  <option value="">-- Select Employee Target --</option>
                  {employees.map(emp => <option key={emp.employeeNumber} value={emp.employeeNumber}>{emp.firstName} {emp.lastName}</option>)}
                </select>
              )}
              <input type="number" placeholder="Gross Salary" className="p-2 border rounded" value={salForm.grossSalary} onChange={e=>setSalForm({...salForm, grossSalary: e.target.value})} required />
              <input type="number" placeholder="Total Deduction" className="p-2 border rounded" value={salForm.totalDeduction} onChange={e=>setSalForm({...salForm, totalDeduction: e.target.value})} required />
              <select className="p-2 border rounded col-span-1 md:col-span-2" value={salForm.monthOfPayment} onChange={e=>setSalForm({...salForm, monthOfPayment: e.target.value})}>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <button type="submit" className="bg-blue-600 text-white font-bold p-2 rounded hover:bg-blue-700 md:col-span-2">{isEditingSalary ? "Update changes" : "Compute and Save Ledger"}</button>
            </form>

            <h3 className="text-xl font-bold mb-2">Salary Logs (CRUD Management Panel)</h3>
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 border-b">
                    <th className="p-3">Employee</th>
                    <th className="p-3">Month</th>
                    <th className="p-3">Gross ($)</th>
                    <th className="p-3">Deduction ($)</th>
                    <th className="p-3">Net ($)</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.map(s => (
                    <tr key={s.salaryId} className="border-b hover:bg-gray-50">
                      <td className="p-3">{s.firstName} {s.lastName}</td>
                      <td className="p-3">{s.monthOfPayment}</td>
                      <td className="p-3">{s.grossSalary}</td>
                      <td className="p-3">{s.totalDeduction}</td>
                      <td className="p-3 font-semibold text-green-700">{s.netSalary}</td>
                      <td className="p-3 flex gap-2">
                        <button onClick={() => { setIsEditingSalary(true); setSalForm(s); }} className="text-blue-600 hover:text-blue-800"><Edit size={18}/></button>
                        <button onClick={() => handleDeleteSalary(s.salaryId)} className="text-red-600 hover:text-red-800"><Trash2 size={18}/></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentPage === 'Reports' && (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
              <h2 className="text-2xl font-bold text-gray-800">System Dynamic Payroll Reports</h2>
              <div className="flex gap-2">
                {['daily', 'weekly', 'monthly'].map(f => (
                  <button key={f} onClick={() => setReportFilter(f)} className={`px-4 py-1 rounded capitalize font-medium text-sm border ${reportFilter === f ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>{f}</button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b">
                    <th className="p-3">Employee No</th>
                    <th className="p-3">Full Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Gross Salary</th>
                    <th className="p-3">Deductions</th>
                    <th className="p-3">Net Payout</th>
                    <th className="p-3">Month Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 ? (
                    <tr><td colSpan="7" className="p-4 text-center text-gray-500">No records found within this specific timeframe query window.</td></tr>
                  ) : reports.map((r, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-3 font-mono">{r.employeeNumber}</td>
                      <td className="p-3">{r.firstName} {r.lastName}</td>
                      <td className="p-3">{r.departmentName || 'N/A'}</td>
                      <td className="p-3">{r.grossSalary}</td>
                      <td className="p-3 text-red-600">-{r.totalDeduction}</td>
                      <td className="p-3 font-bold text-green-600">{r.netSalary}</td>
                      <td className="p-3">{r.monthOfPayment}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}