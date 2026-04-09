import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Plus, Trash2, AlertCircle, Users, BookMarked } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [newCourse, setNewCourse] = useState({
    code: '', title: '', description: '', credits: '', instructor: '', capacity: '', days: '', start_time: '', end_time: ''
  });

  const fetchCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/courses', { headers: { 'Authorization': `Bearer ${user.token}` } });
      const data = await res.json();
      setCourses(data);
    } catch (err) { setError('Failed to fetch courses'); }
  };

  const fetchRegistrations = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/registrations', { headers: { 'Authorization': `Bearer ${user.token}` } });
      const data = await res.json();
      setRegistrations(data);
    } catch (err) { setError('Failed to fetch registrations'); }
  };

  useEffect(() => {
    fetchCourses();
    fetchRegistrations();
  }, [user.token]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      const res = await fetch('http://localhost:3000/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify(newCourse)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setSuccess('Course created successfully');
      setNewCourse({ code: '', title: '', description: '', credits: '', instructor: '', capacity: '', days: '', start_time: '', end_time: '' });
      fetchCourses();
    } catch (err) { setError(err.message); }
  };

  const handleDeleteCourse = async (id) => {
    setError(''); setSuccess('');
    try {
      const res = await fetch(`http://localhost:3000/api/courses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error('Failed to delete course');
      setSuccess('Course deleted successfully');
      fetchCourses(); fetchRegistrations();
    } catch (err) { setError(err.message); }
  };

  const handleDropRegistration = async (id) => {
    setError(''); setSuccess('');
    try {
      const res = await fetch(`http://localhost:3000/api/registrations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error('Failed to force drop registration');
      setSuccess('Registration removed successfully');
      fetchRegistrations();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-8">Admin Dashboard</h1>

      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg mb-6 flex items-center gap-2"><AlertCircle size={20}/> {error}</div>}
      {success && <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-4 rounded-lg mb-6">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Course Creation Form */}
        <div className="glass-card lg:col-span-5 self-start">
          <h2 className="text-2xl font-bold mb-6 border-b border-white/10 pb-4">Add Course into Catalog</h2>
          <form onSubmit={handleCreateCourse}>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label>Course Code</label>
                <input type="text" required value={newCourse.code} onChange={e => setNewCourse({...newCourse, code: e.target.value})} placeholder="e.g. CS101" />
              </div>
              <div className="form-group">
                <label>Course Title</label>
                <input type="text" required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} />
              </div>
            </div>
            
            <div className="form-group">
              <label>Description</label>
              <input type="text" value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label>Faculty / Instructor</label>
                <input type="text" required value={newCourse.instructor} onChange={e => setNewCourse({...newCourse, instructor: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input type="number" required value={newCourse.capacity} onChange={e => setNewCourse({...newCourse, capacity: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label>Credits</label>
                <input type="number" required value={newCourse.credits} onChange={e => setNewCourse({...newCourse, credits: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Days (MWF, TTh)</label>
                <input type="text" required value={newCourse.days} onChange={e => setNewCourse({...newCourse, days: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label>Start Time (HH:MM)</label>
                <input type="time" required value={newCourse.start_time} onChange={e => setNewCourse({...newCourse, start_time: e.target.value})} />
              </div>
              <div className="form-group">
                <label>End Time (HH:MM)</label>
                <input type="time" required value={newCourse.end_time} onChange={e => setNewCourse({...newCourse, end_time: e.target.value})} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full mt-4 py-3">
              <Plus size={20} /> Deploy Course
            </button>
          </form>
        </div>

        {/* Management Views */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          <div className="glass-card">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6 border-b border-white/10 pb-4"><Users className="text-secondary" /> Student Registrations & Conflict Overrides</h3>
            {registrations.length === 0 ? <p className="text-slate-500">No active student enrollments.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-slate-400 border-b border-white/10">
                      <th className="pb-3 font-medium">Student</th>
                      <th className="pb-3 font-medium">Course</th>
                      <th className="pb-3 font-medium">Schedule Time</th>
                      <th className="pb-3 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map(reg => (
                      <tr key={reg.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-4 text-slate-200">{reg.username}</td>
                        <td className="py-4 text-indigo-400 font-medium">{reg.code}</td>
                        <td className="py-4 text-slate-300 text-sm">{reg.days} {reg.start_time}</td>
                        <td className="py-4">
                          <button onClick={() => handleDropRegistration(reg.id)} className="btn btn-danger py-1 px-3 text-xs w-full justify-start">
                            <Trash2 size={14} /> Sever Registration
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="glass-card">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6 border-b border-white/10 pb-4"><BookMarked className="text-primary"/> Active Course Directory</h3>
            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {courses.map(course => (
                <div key={course.id} className="flex justify-between items-center p-4 bg-slate-900/50 rounded-xl border border-white/5">
                  <div>
                    <div className="font-bold text-slate-200"><span className="text-primary">{course.code}</span> - {course.title}</div>
                    <div className="text-sm text-slate-400 mt-1">{course.capacity} seats | {course.credits} credits | Faculty: {course.instructor}</div>
                  </div>
                  <button onClick={() => handleDeleteCourse(course.id)} className="btn bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white p-2">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
