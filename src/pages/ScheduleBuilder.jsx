import React, { useState, useEffect, useContext, useMemo } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Trash2, AlertCircle, Calendar } from 'lucide-react';

const ScheduleBuilder = () => {
  const { user } = useContext(AuthContext);
  const [myCourses, setMyCourses] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const dayMap = { 'M': 1, 'T': 2, 'W': 3, 'Th': 4, 'F': 5 }; // Days map for CSS columns

  const fetchMyCourses = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/registrations', {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch schedule');
      const data = await res.json();
      setMyCourses(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, [user.token]);

  const handleDrop = async (registrationId) => {
    setError(''); setSuccess('');
    try {
      const res = await fetch(`http://localhost:3000/api/registrations/${registrationId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (!res.ok) throw new Error('Failed to drop course');
      setSuccess('Course dropped successfully.');
      fetchMyCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  // Process courses for visual calendar rendering
  const calendarBlocks = useMemo(() => {
    const blocks = [];
    myCourses.forEach(course => {
      // Split days 'MWF' -> ['M', 'W', 'F']; 'TTh' -> ['T', 'Th']
      const daysStr = course.days;
      const days = [];
      let i = 0;
      while (i < daysStr.length) {
        if (daysStr[i] === 'T' && daysStr[i+1] === 'h') {
          days.push('Th'); i += 2;
        } else {
          days.push(daysStr[i]); i += 1;
        }
      }

      const [startH, startM] = course.start_time.split(':').map(Number);
      const [endH, endM] = course.end_time.split(':').map(Number);
      
      const startRowIndex = (startH - 8) + (startM/60); // 8 AM is row 1
      const endRowIndex = (endH - 8) + (endM/60);
      
      const durationRows = endRowIndex - startRowIndex;

      days.forEach(day => {
        if (dayMap[day]) {
          blocks.push({
            ...course,
            gridColumn: dayMap[day] + 1, // +1 because time label is col 1
            gridRowStart: Math.floor(startRowIndex * 1) + 2, // 8AM starts row 2
            durationRows: durationRows
            // In a more complex CSS grid, we'd multiply by 4 for 15min increments. 
            // For simplicity, we just use absolute pos if needed, or row scaling.
          });
        }
      });
    });

    // Detect conflicts natively in UI (if overlapping)
    blocks.forEach((b1, idx) => {
      b1.conflict = false;
      blocks.forEach((b2, jdx) => {
        if (idx !== jdx && b1.gridColumn === b2.gridColumn) {
          const b1Start = b1.gridRowStart;
          const b1End = b1.gridRowStart + b1.durationRows;
          const b2Start = b2.gridRowStart;
          const b2End = b2.gridRowStart + b2.durationRows;
          // Substantial overlap
          if (b1Start < b2End && b2Start < b1End) {
             b1.conflict = true;
          }
        }
      });
    });

    return blocks;
  }, [myCourses]);


  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Schedule Builder</h1>
        <p className="text-slate-400 mt-2">Manage your current registrations and view your weekly timetable.</p>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg mb-6 flex items-center gap-2"><AlertCircle/> {error}</div>}
      {success && <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-4 rounded-lg mb-6 flex items-center gap-2"><AlertCircle/> {success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Course List Panel */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2 border-b border-white/10 pb-2"><Calendar size={20}/> My Courses</h2>
          {myCourses.length === 0 ? (
            <p className="text-slate-500 text-sm">No courses added. Go to the Catalog to register.</p>
          ) : (
            myCourses.map(course => (
              <div key={course.registration_id} className="glass-card p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-100">{course.code}</h3>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">{course.status}</span>
                </div>
                <p className="text-xs text-slate-400 mb-4">{course.title}</p>
                <div className="text-xs text-slate-300 mb-3 bg-slate-800/50 p-2 rounded">
                  <div><strong>Time:</strong> {course.days} {course.start_time}-{course.end_time}</div>
                  <div><strong>Credits:</strong> {course.credits}</div>
                </div>
                <button onClick={() => handleDrop(course.registration_id)} className="btn btn-danger w-full py-1.5 text-sm h-auto flex justify-center">
                  <Trash2 size={14} /> Drop
                </button>
              </div>
            ))
          )}
        </div>

        {/* Calendar Grid */}
        <div className="lg:col-span-3">
          <div className="calendar-container shadow-2xl">
            {/* Header */}
            <div className="calendar-header bg-dark border-r border-white/5">Time</div>
            {daysOfWeek.map(day => (
              <div key={day} className="calendar-header">{day}</div>
            ))}

            {/* Time labels and Grid cells */}
            {[8,9,10,11,12,13,14,15,16,17,18,19].map((hour, idx) => (
              <React.Fragment key={hour}>
                <div className="calendar-time-label" style={{ gridRow: idx + 2, gridColumn: 1 }}>
                  {hour > 12 ? hour - 12 : hour}:00 {hour >= 12 ? 'PM' : 'AM'}
                </div>
                {daysOfWeek.map((_, colIdx) => (
                  <div key={colIdx} className="calendar-cell" style={{ gridRow: idx + 2, gridColumn: colIdx + 2 }} />
                ))}
              </React.Fragment>
            ))}

            {/* Blocks overlay */}
            {calendarBlocks.map((block, idx) => (
              <div 
                key={`${block.registration_id}-${idx}`}
                className={`course-block flex flex-col ${block.conflict ? 'conflict' : 'bg-primary/80 border border-primary/50'}`}
                style={{
                  gridColumn: block.gridColumn,
                  gridRowStart: block.gridRowStart,
                  gridRowEnd: `span ${Math.max(1, Math.round(block.durationRows))}`,
                  marginTop: `${(block.gridRowStart % 1) * 60}px` // Simple offset
                }}
                title={block.conflict ? "Conflict Detected!" : ""}
              >
                <span className="font-bold">{block.code}</span>
                <span className="text-xs opacity-80 truncate">{block.title}</span>
                <span className="text-xs mt-auto">{block.start_time} - {block.end_time}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ScheduleBuilder;
