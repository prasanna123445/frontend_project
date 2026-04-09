import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, Calendar, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [dbStats, setDbStats] = useState({ courses: 0, registrations: 0 });

  useEffect(() => {
    // Quick summarize stats for the dashboard
    async function fetchData() {
      try {
        const resReg = await fetch('http://localhost:3000/api/registrations', { headers: { 'Authorization': `Bearer ${user.token}` } });
        const dataReg = await resReg.json();
        const resCourse = await fetch('http://localhost:3000/api/courses', { headers: { 'Authorization': `Bearer ${user.token}` } });
        const dataCourse = await resCourse.json();
        
        setDbStats({
          courses: dataCourse.length,
          registrations: dataReg.length
        });
      } catch (err) {
        console.error("error fetching DB stats", err);
      }
    }
    fetchData();
  }, [user.token]);

  return (
    <div className="animate-fade-in">
      <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-8">Welcome, {user.username}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="glass-card flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary mb-4">
              <BookOpen size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Course Catalog</h2>
            <p className="text-slate-400 mb-6">Browse through {dbStats.courses} available courses. Search by name, faculty, or timings, and enroll into the classes you need for this semester.</p>
          </div>
          <Link to="/student/catalog" className="btn btn-primary w-full md:w-auto">
            Browse Courses <ChevronRight size={16} />
          </Link>
        </div>

        <div className="glass-card flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center text-secondary mb-4">
              <Calendar size={24} />
            </div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Schedule Builder</h2>
            <p className="text-slate-400 mb-6">You currently have {dbStats.registrations} registered course(s). View your interactive weekly timetable and drop any overlapping courses.</p>
          </div>
          <Link to="/student/schedule" className="btn btn-primary w-full md:w-auto" style={{ backgroundImage: 'linear-gradient(to bottom right, var(--secondary-color), #be185d)'}}>
            Manage Schedule <ChevronRight size={16} />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default StudentDashboard;
