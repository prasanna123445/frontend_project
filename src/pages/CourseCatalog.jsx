import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Search, Plus, BookOpen, Clock, AlertCircle, CheckCircle } from 'lucide-react';

const CourseCatalog = () => {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [myCourses, setMyCourses] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchCourses();
    fetchMyCourses();
  }, [user.token]);

  const fetchCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/courses', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      setCourses(data);
    } catch (err) {
      setError('Failed to fetch courses');
    }
  };

  const fetchMyCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/registrations', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMyCourses(data.map(d => d.id)); // Just store course IDs the student has
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegister = async (courseId) => {
    setError(''); setSuccess('');
    try {
      const res = await fetch('http://localhost:3000/api/registrations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ course_id: courseId })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.conflict) {
          throw new Error(`${data.error}: Conflicts with ${data.conflict.title} (${data.conflict.code})`);
        }
        throw new Error(data.error);
      }
      setSuccess('Successfully registered for course!');
      fetchMyCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent m-0">Course Catalog</h1>
          <p className="text-slate-400 mt-2">Browse and search for courses to add to your schedule.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <input 
            type="text" 
            placeholder="Search courses, faculty..." 
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-darkSecondary border border-white/10 text-white focus:border-primary outline-none transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 text-slate-400" size={20} />
        </div>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg mb-6 flex items-center gap-2"><AlertCircle/> {error}</div>}
      {success && <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-4 rounded-lg mb-6 flex items-center gap-2"><CheckCircle/> {success}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(course => {
          const isRegistered = myCourses.includes(course.id);
          return (
            <div key={course.id} className="glass-card flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-100">{course.code}</h3>
                  <span className="text-sm font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">{course.credits} Credits</span>
                </div>
                <span className="text-xs font-medium bg-slate-800 text-slate-300 px-2 py-1 rounded-full border border-slate-700">
                  {course.capacity} Seats
                </span>
              </div>
              
              <div className="flex-grow">
                <h4 className="font-medium text-lg mb-2">{course.title}</h4>
                <p className="text-slate-400 text-sm mb-4 line-clamp-2">{course.description}</p>
                
                <div className="space-y-2 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-slate-500" />
                    <span>Faculty: <span className="text-slate-100">{course.instructor}</span></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-slate-500" />
                    <span>{course.days} ({course.start_time} - {course.end_time})</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-white/10">
                {isRegistered ? (
                  <button disabled className="btn w-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 cursor-not-allowed">
                    <CheckCircle size={16} /> Enrolled
                  </button>
                ) : (
                  <button onClick={() => handleRegister(course.id)} className="btn btn-primary w-full">
                    <Plus size={16} /> Register
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {filteredCourses.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          No courses found matching "{searchTerm}"
        </div>
      )}
    </div>
  );
};

export default CourseCatalog;
