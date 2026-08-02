import React, { useState, useEffect, useRef } from 'react';
import {
  Dumbbell,
  ShoppingBag,
  Briefcase,
  BookOpen,
  Utensils,
  Moon,
  Sun,
  Users,
  Plane,
  Heart,
  Code,
  Phone,
  Coffee,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Trash2,
  X,
  Plus,
  Clock,
  Check,
  LogIn,
  UserPlus,
  User,
  Mail,
  Lock,
  LogOut
} from 'lucide-react';
import './App.css';

// Meridian Brand Logo (matches user spec reference image)
function MeridianLogo({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 100 100" className={`${className} select-none overflow-visible flex-shrink-0`}>
      {/* Outer track background */}
      <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e0db" strokeWidth="6" className="stroke-slate-200 dark:stroke-slate-800" />
      {/* Inner track background */}
      <circle cx="50" cy="50" r="28" fill="none" stroke="#e2e0db" strokeWidth="6" className="stroke-slate-200 dark:stroke-slate-800" />
      
      {/* Outer ring task arc (dark green) from 12 to 4 o'clock */}
      <path d="M 50 8 A 42 42 0 0 1 86.37 71" fill="none" stroke="#235c37" strokeWidth="6" strokeLinecap="round" />
      
      {/* Inner ring task arc (medium green) from 7 to 9:30 o'clock */}
      <path d="M 36.0 74.25 A 28 28 0 0 1 23 57.2" fill="none" stroke="#4aae5a" strokeWidth="6" strokeLinecap="round" />
      
      {/* Center Hands (short hour hand and minute hand) */}
      {/* Hour hand pointing to 10 o'clock */}
      <line x1="50" y1="50" x2="38" y2="43" stroke="#171b26" strokeWidth="4.5" strokeLinecap="round" className="stroke-slate-900 dark:stroke-slate-100" />
      {/* Minute hand pointing to 2 o'clock */}
      <line x1="50" y1="50" x2="65" y2="41" stroke="#171b26" strokeWidth="4.5" strokeLinecap="round" className="stroke-slate-900 dark:stroke-slate-100" />
      {/* Center pin */}
      <circle cx="50" cy="50" r="4.5" fill="#171b26" className="fill-slate-900 dark:fill-slate-100" />
    </svg>
  );
}

// 12 Allowed Icons
const ICONS = {
  dumbbell: Dumbbell,
  'shopping-bag': ShoppingBag,
  briefcase: Briefcase,
  'book-open': BookOpen,
  utensils: Utensils,
  moon: Moon,
  users: Users,
  plane: Plane,
  heart: Heart,
  code: Code,
  phone: Phone,
  coffee: Coffee,
};

// Fixed Palette of 6 Colors
const COLOR_OPTIONS = [
  { id: 'amber', name: 'Amber', hex: '#f59e0b', border: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' },
  { id: 'blue', name: 'Blue', hex: '#3b82f6', border: '#3b82f6', glow: 'rgba(59, 130, 246, 0.4)' },
  { id: 'emerald', name: 'Emerald', hex: '#10b981', border: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' },
  { id: 'violet', name: 'Violet', hex: '#8b5cf6', border: '#8b5cf6', glow: 'rgba(139, 92, 246, 0.4)' },
  { id: 'orange', name: 'Orange', hex: '#f97316', border: '#f97316', glow: 'rgba(249, 115, 22, 0.4)' },
  { id: 'rose', name: 'Rose', hex: '#f43f5e', border: '#f43f5e', glow: 'rgba(244, 63, 94, 0.4)' },
];

const COLOR_MAP = COLOR_OPTIONS.reduce((acc, c) => {
  acc[c.id] = c;
  return acc;
}, {});

// Geometry Constants
const CX = 200;
const CY = 200;
const AM_R_OUT = 135;
const AM_R_IN = 100;
const PM_R_OUT = 180;
const PM_R_IN = 145;

function getRadii(isPM) {
  return isPM ? { rOut: PM_R_OUT, rIn: PM_R_IN } : { rOut: AM_R_OUT, rIn: AM_R_IN };
}

// Convert Polar to XY SVG coordinates
function polarToXY(cx, cy, radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

// Generate SVG path for a task arc segment
function describeArc(cx, cy, startMinutes, endMinutes, isPM) {
  const { rOut, rIn } = getRadii(isPM);
  
  const startAngle = (startMinutes % 720) * 0.5;
  let endAngle = (endMinutes % 720) * 0.5;
  // If task ends on noon/midnight, it represents 720 minutes which resolves to 360 degrees
  if (endAngle === 0 && endMinutes > startMinutes) {
    endAngle = 360;
  }
  
  const outerStart = polarToXY(cx, cy, rOut, startAngle);
  const outerEnd = polarToXY(cx, cy, rOut, endAngle);
  const innerStart = polarToXY(cx, cy, rIn, startAngle);
  const innerEnd = polarToXY(cx, cy, rIn, endAngle);
  
  const angleDiff = endAngle - startAngle;
  const largeArcFlag = angleDiff > 180 ? 1 : 0;
  
  return `
    M ${outerStart.x} ${outerStart.y}
    A ${rOut} ${rOut} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}
    L ${innerEnd.x} ${innerEnd.y}
    A ${rIn} ${rIn} 0 ${largeArcFlag} 0 ${innerStart.x} ${innerStart.y}
    Z
  `.trim();
}

// Helper to format date in YYYY-MM-DD
const getTodayStr = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const date = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${date}`;
};

// Formatting Time Label
const formatTime = (totalMinutes) => {
  const mins = totalMinutes % 1440;
  let hour = Math.floor(mins / 60);
  const minute = mins % 60;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) hour = 12;
  const minuteStr = String(minute).padStart(2, '0');
  return `${hour}:${minuteStr} ${ampm}`;
};

// Format duration
const formatDuration = (start, end) => {
  const diff = end - start;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

// Formats full date in human readable way
const formatHumanDate = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Generate 15-minute time options for a given ring zone
function getRingTimeOptions(isPM) {
  const options = [];
  const startMin = isPM ? 720 : 0;
  const endMin = isPM ? 1440 : 720;
  for (let m = startMin; m <= endMin; m += 15) {
    options.push({ value: m, label: formatTime(m) });
  }
  return options;
}

function App() {
  const svgRef = useRef(null);
  const dateInputRef = useRef(null);
  const dragRef = useRef(null); // Ref to hold synchronous active drag coordinates
  
  // Theme state selection (Light / Dark)
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('meridian_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  // User Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('meridian_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'signup'
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Date selection state
  const [selectedDate, setSelectedDate] = useState(() => getTodayStr());
  
  // App system time for Now Hand
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // User isolated task state
  const [tasksByDate, setTasksByDate] = useState({});

  // UI state variables
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  
  // Dragging state representing current operation triggers
  const [dragState, setDragState] = useState(null);
  const [dragPreview, setDragPreview] = useState(null);

  // Sync tasks when currentUser changes
  useEffect(() => {
    if (currentUser) {
      try {
        const stored = localStorage.getItem(`meridian_tasks_${currentUser.id}`);
        setTasksByDate(stored ? JSON.parse(stored) : {});
      } catch (e) {
        console.error('Failed to load tasks', e);
        setTasksByDate({});
      }
    } else {
      setTasksByDate({});
    }
    selectTask(null);
  }, [currentUser]);

  // Debounced task database local storage updates per user
  useEffect(() => {
    if (!currentUser) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(`meridian_tasks_${currentUser.id}`, JSON.stringify(tasksByDate));
      } catch (e) {
        console.error('Failed to save tasks', e);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [tasksByDate, currentUser]);

  // Sync current user session
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('meridian_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('meridian_current_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Keep theme saved
  useEffect(() => {
    try {
      localStorage.setItem('meridian_theme', isDark ? 'dark' : 'light');
    } catch (e) {
      console.error(e);
    }
  }, [isDark]);

  // Keep now hand ticking smoothly (60fps)
  useEffect(() => {
    let animId;
    const update = () => {
      setCurrentTime(new Date());
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, []);

  const activeTasks = tasksByDate[selectedDate] || [];

  // Helper to determine if there is a collision
  const hasCollision = (start, end, excludeId = null) => {
    const isPM = start >= 720;
    return activeTasks.some(t => {
      if (t.id === excludeId) return false;
      const tPM = t.startMinutes >= 720;
      if (tPM !== isPM) return false;
      return t.startMinutes < end && t.endMinutes > start;
    });
  };

  // Nudge dates
  const shiftDate = (amount) => {
    selectTask(null);
    const current = new Date(selectedDate + 'T00:00:00');
    current.setDate(current.getDate() + amount);
    setSelectedDate(getTodayStr(current));
  };

  // Generate 7 week view days centered on active day
  const getWeekDays = () => {
    const current = new Date(selectedDate + 'T00:00:00');
    const days = [];
    for (let i = -3; i <= 3; i++) {
      const d = new Date(current);
      d.setDate(current.getDate() + i);
      days.push(getTodayStr(d));
    }
    return days;
  };

  // Add tasks
  const addTask = (task) => {
    setTasksByDate(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), task]
    }));
  };

  // Edit task values
  const updateTask = (id, fields) => {
    setTasksByDate(prev => {
      const updated = (prev[selectedDate] || []).map(t => {
        if (t.id === id) {
          return { ...t, ...fields };
        }
        return t;
      });
      return { ...prev, [selectedDate]: updated };
    });
  };

  // Delete task
  const deleteTask = (id) => {
    setTasksByDate(prev => ({
      ...prev,
      [selectedDate]: (prev[selectedDate] || []).filter(t => t.id !== id)
    }));
    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
  };

  const selectTask = (id) => {
    if (selectedTaskId && selectedTaskId !== id) {
      const prevSelected = activeTasks.find(t => t.id === selectedTaskId);
      if (prevSelected && prevSelected.isNew) {
        deleteTask(prevSelected.id);
      }
    }
    setSelectedTaskId(id);
  };

  const handleTimeChange = (type, value) => {
    const task = activeTasks.find(t => t.id === selectedTaskId);
    if (!task) return;
    let newStart = type === 'start' ? value : task.startMinutes;
    let newEnd = type === 'end' ? value : task.endMinutes;
    
    if (newStart >= newEnd) {
      if (type === 'start') {
        newEnd = newStart + 15;
      } else {
        newStart = newEnd - 15;
      }
    }
    
    updateTask(task.id, { startMinutes: newStart, endMinutes: newEnd });
  };

  const handleCloseEditor = () => {
    if (selectedTask && selectedTask.isNew) {
      deleteTask(selectedTask.id);
    }
    setSelectedTaskId(null);
  };

  const handleSaveTask = () => {
    if (selectedTask) {
      if (selectedTask.isNew) {
        updateTask(selectedTask.id, { isNew: false });
      }
      setSelectedTaskId(null);
    }
  };

  // Keyboard navigation listener
  const handleKeyDown = (e, task) => {
    let nudgeStart = 0;
    let nudgeEnd = 0;
    let isArrow = false;

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      isArrow = true;
      if (e.shiftKey) nudgeEnd = 15;
      else {
        nudgeStart = 15;
        nudgeEnd = 15;
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      isArrow = true;
      if (e.shiftKey) nudgeEnd = -15;
      else {
        nudgeStart = -15;
        nudgeEnd = -15;
      }
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteTask(task.id);
      return;
    }

    if (isArrow) {
      e.preventDefault();
      const isPM = task.startMinutes >= 720;
      const minLimit = isPM ? 720 : 0;
      const maxLimit = isPM ? 1440 : 720;

      let nextStart = task.startMinutes + nudgeStart;
      let nextEnd = task.endMinutes + nudgeEnd;

      if (nextEnd - nextStart < 15) return; // Min duration
      if (nextStart < minLimit || nextEnd > maxLimit) return; // Boundary clamp
      if (hasCollision(nextStart, nextEnd, task.id)) return; // Collision block

      updateTask(task.id, { startMinutes: nextStart, endMinutes: nextEnd });
    }
  };

  // Mouse / Pointer Event Coordinates calculations
  const getMinutesFromPointer = (px, py, lastMinutes, isPM) => {
    const dx = px - CX;
    const dy = py - CY;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const normalized = (angle + 360) % 360;
    const baseMinutes = normalized / 0.5;
    const snappedMinutes = Math.round(baseMinutes / 15) * 15;
    const ringOffset = isPM ? 720 : 0;
    const rawMinutes = snappedMinutes + ringOffset;

    // Continuous unwrapping check
    let delta = rawMinutes - lastMinutes;
    let adjustedMinutes = rawMinutes;
    if (delta > 360) {
      adjustedMinutes -= 720;
    } else if (delta < -360) {
      adjustedMinutes += 720;
    }

    // Clamp limits
    const minLimit = isPM ? 720 : 0;
    const maxLimit = isPM ? 1440 : 720;
    return Math.max(minLimit, Math.min(maxLimit, adjustedMinutes));
  };

  // Pointer start handlers
  const handleSvgPointerDown = (e) => {
    if (e.target.closest('[data-handle]') || e.target.closest('[data-task-path]')) {
      return; // Handled by inner items
    }
    selectTask(null);

    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dx = px - CX;
    const dy = py - CY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 80 || dist > 200) return; // outside bounds

    const isPM = dist >= 140;
    const ringOffset = isPM ? 720 : 0;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const normalized = (angle + 360) % 360;
    const snapped = Math.round((normalized / 0.5) / 15) * 15;
    const absMinutes = snapped === 720 ? 720 + ringOffset : snapped + ringOffset;

    if (hasCollision(absMinutes, absMinutes + 15)) return; // collision at creation point

    svgRef.current.setPointerCapture(e.pointerId);

    const activeDrag = {
      type: 'create',
      isPM,
      anchorMinutes: absMinutes,
      lastMinutes: absMinutes,
    };
    
    dragRef.current = activeDrag;
    setDragState(activeDrag);

    setDragPreview({
      startMinutes: absMinutes,
      endMinutes: absMinutes + 15,
      isPM,
      isBlocked: false,
    });
  };

  const handleTaskPointerDown = (e, task) => {
    e.stopPropagation();
    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dx = px - CX;
    const dy = py - CY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const isPM = dist >= 140;
    const ringOffset = isPM ? 720 : 0;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const normalized = (angle + 360) % 360;
    const snapped = Math.round((normalized / 0.5) / 15) * 15;
    const absMinutes = snapped + ringOffset;

    svgRef.current.setPointerCapture(e.pointerId);

    const activeDrag = {
      type: 'move',
      taskId: task.id,
      isPM,
      originalStart: task.startMinutes,
      originalEnd: task.endMinutes,
      dragStartMin: absMinutes,
      lastMinutes: absMinutes,
    };
    
    dragRef.current = activeDrag;
    setDragState(activeDrag);

    setDragPreview({
      taskId: task.id,
      startMinutes: task.startMinutes,
      endMinutes: task.endMinutes,
      isPM,
      isBlocked: false,
    });

    selectTask(task.id);
  };

  const handleHandlePointerDown = (e, task, handleType) => {
    e.stopPropagation();
    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const dx = px - CX;
    const dy = py - CY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const isPM = dist >= 140;
    const ringOffset = isPM ? 720 : 0;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    const normalized = (angle + 360) % 360;
    const snapped = Math.round((normalized / 0.5) / 15) * 15;
    const absMinutes = snapped + ringOffset;

    svgRef.current.setPointerCapture(e.pointerId);

    const activeDrag = {
      type: handleType === 'start' ? 'resize-start' : 'resize-end',
      taskId: task.id,
      isPM,
      fixedMinutes: handleType === 'start' ? task.endMinutes : task.startMinutes,
      lastMinutes: absMinutes,
    };
    
    dragRef.current = activeDrag;
    setDragState(activeDrag);

    setDragPreview({
      taskId: task.id,
      startMinutes: task.startMinutes,
      endMinutes: task.endMinutes,
      isPM,
      isBlocked: false,
    });

    selectTask(task.id);
  };

  // Pointer drag move
  const handleSvgPointerMove = (e) => {
    const activeDrag = dragRef.current;
    if (!activeDrag) return;

    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const isPM = activeDrag.isPM;
    const minLimit = isPM ? 720 : 0;
    const maxLimit = isPM ? 1440 : 720;

    const currentMinutes = getMinutesFromPointer(px, py, activeDrag.lastMinutes, isPM);

    // Save back to ref synchronously to avoid React state closure latency
    activeDrag.lastMinutes = currentMinutes;

    if (activeDrag.type === 'create') {
      let start = Math.min(activeDrag.anchorMinutes, currentMinutes);
      let end = Math.max(activeDrag.anchorMinutes, currentMinutes);

      if (start === end) {
        if (currentMinutes >= activeDrag.anchorMinutes) end = start + 15;
        else start = end - 15;
      }

      start = Math.max(minLimit, start);
      end = Math.min(maxLimit, end);

      if (end - start < 15) {
        if (start === minLimit) end = start + 15;
        else start = end - 15;
      }

      const blocked = hasCollision(start, end);
      setDragPreview({
        startMinutes: start,
        endMinutes: end,
        isPM,
        isBlocked: blocked,
      });
    }
    
    else if (activeDrag.type === 'resize-start') {
      let start = currentMinutes;
      let end = activeDrag.fixedMinutes;

      if (end - start < 15) start = end - 15;
      start = Math.max(minLimit, start);

      const blocked = hasCollision(start, end, activeDrag.taskId);
      setDragPreview({
        taskId: activeDrag.taskId,
        startMinutes: start,
        endMinutes: end,
        isPM,
        isBlocked: blocked,
      });
    }
    
    else if (activeDrag.type === 'resize-end') {
      let start = activeDrag.fixedMinutes;
      let end = currentMinutes;

      if (end - start < 15) end = start + 15;
      end = Math.min(maxLimit, end);

      const blocked = hasCollision(start, end, activeDrag.taskId);
      setDragPreview({
        taskId: activeDrag.taskId,
        startMinutes: start,
        endMinutes: end,
        isPM,
        isBlocked: blocked,
      });
    }
    
    else if (activeDrag.type === 'move') {
      const clickDelta = currentMinutes - activeDrag.dragStartMin;
      let start = activeDrag.originalStart + clickDelta;
      let end = activeDrag.originalEnd + clickDelta;

      if (start < minLimit) {
        const shift = minLimit - start;
        start += shift;
        end += shift;
      }
      if (end > maxLimit) {
        const shift = end - maxLimit;
        start -= shift;
        end -= shift;
      }

      const blocked = hasCollision(start, end, activeDrag.taskId);
      setDragPreview({
        taskId: activeDrag.taskId,
        startMinutes: start,
        endMinutes: end,
        isPM,
        isBlocked: blocked,
      });
    }
  };

  // Pointer drag release
  const handleSvgPointerUp = (e) => {
    const activeDrag = dragRef.current;
    if (!activeDrag) return;
    svgRef.current.releasePointerCapture(e.pointerId);

    if (dragPreview && !dragPreview.isBlocked) {
      if (activeDrag.type === 'create') {
        const newId = 'task-' + Date.now();
        const newTask = {
          id: newId,
          title: 'New Session',
          startMinutes: dragPreview.startMinutes,
          endMinutes: dragPreview.endMinutes,
          colorId: 'blue',
          icon: 'briefcase',
          isNew: true,
        };
        addTask(newTask);
        selectTask(newId);
      } else {
        updateTask(activeDrag.taskId, {
          startMinutes: dragPreview.startMinutes,
          endMinutes: dragPreview.endMinutes,
        });
      }
    }

    dragRef.current = null;
    setDragState(null);
    setDragPreview(null);
  };

  // Auth form submissions
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    const { username, email, password } = authForm;

    if (!username.trim() || !password.trim()) {
      setAuthError('Username and password are required.');
      return;
    }

    let users = {};
    try {
      const stored = localStorage.getItem('meridian_users');
      if (stored) users = JSON.parse(stored);
    } catch {
      users = {};
    }

    if (authScreen === 'signup') {
      if (!email.trim()) {
        setAuthError('Email is required.');
        return;
      }
      if (users[username.toLowerCase()]) {
        setAuthError('Username already exists.');
        return;
      }
      
      const newUser = {
        id: 'user-' + Date.now(),
        username: username.trim(),
        email: email.trim(),
        password: password // In simulation we store plain text passwords
      };

      users[username.toLowerCase()] = newUser;
      localStorage.setItem('meridian_users', JSON.stringify(users));
      setCurrentUser(newUser);
      setAuthForm({ username: '', email: '', password: '' });
    } else {
      const existingUser = users[username.toLowerCase()];
      if (!existingUser || existingUser.password !== password) {
        setAuthError('Invalid username or password.');
        return;
      }
      setCurrentUser(existingUser);
      setAuthForm({ username: '', email: '', password: '' });
    }
  };

  // Find task currently selected
  const selectedTask = activeTasks.find(t => t.id === selectedTaskId);

  // Position for inline Task Editor
  const getPopoverPosition = (task) => {
    if (!task) return { x: 200, y: 200 };
    
    // Use preview location if active dragging
    const startM = dragPreview && dragPreview.taskId === task.id ? dragPreview.startMinutes : task.startMinutes;
    const endM = dragPreview && dragPreview.taskId === task.id ? dragPreview.endMinutes : task.endMinutes;
    
    const isPM = startM >= 720;
    const startAngle = (startM % 720) * 0.5;
    const endAngle = (endM % 720) * 0.5;
    
    let midAngle = (startAngle + endAngle) / 2;
    if (endAngle < startAngle) {
      midAngle = (startAngle + endAngle + 360) / 2;
    }
    
    const { rOut } = getRadii(isPM);
    const popoverRadius = rOut + 25;
    
    return polarToXY(CX, CY, popoverRadius, midAngle);
  };

  const popoverPos = selectedTask ? getPopoverPosition(selectedTask) : null;

  // Now hand configuration (ticking smoothly)
  const currentHour = currentTime.getHours();
  const currentMinute = currentTime.getMinutes();
  const currentSeconds = currentTime.getSeconds() + currentTime.getMilliseconds() / 1000;
  const totalNowMinutes = currentHour * 60 + currentMinute + currentSeconds / 60;
  const isTodaySelected = selectedDate === getTodayStr(currentTime);

  // Hour Hand (Now Hand) - sweeping continuously (short, inside inner ring)
  const nowAngle = (totalNowMinutes % 720) * 0.5;
  const nowRadius = 50; // Inside inner ring (short)
  const nowPos = polarToXY(CX, CY, nowRadius, nowAngle);

  // Minute Hand - sweeping continuously (inside inner ring)
  const minuteAngle = (currentMinute + currentSeconds / 60) * 6;
  const minuteRadius = 75; // Inside inner ring
  const minutePos = polarToXY(CX, CY, minuteRadius, minuteAngle);

  // Second Hand - sweeping continuously (inside inner ring)
  const secondAngle = currentSeconds * 6;
  const secondRadius = 88; // Inside inner ring
  const secondPos = polarToXY(CX, CY, secondRadius, secondAngle);
  const secondBackPos = polarToXY(CX, CY, -15, secondAngle);

  // Identify if any task represents "current activity"
  const activeNowTask = isTodaySelected
    ? activeTasks.find(t => totalNowMinutes >= t.startMinutes && totalNowMinutes < t.endMinutes)
    : null;

  // Sidebar stats
  const totalMinutesScheduled = activeTasks.reduce((sum, t) => sum + (t.endMinutes - t.startMinutes), 0);
  const formattedScheduledHours = formatDuration(0, totalMinutesScheduled);
  const formattedFreeHours = formatDuration(0, 1440 - totalMinutesScheduled);

  // If user is not logged in, show Signup/Login Screen
  if (!currentUser) {
    return (
      <div className={`min-h-screen font-sans antialiased flex flex-col items-center justify-center p-4 transition-colors duration-200 ${
        isDark ? 'bg-[#090b0e] text-slate-100' : 'bg-slate-50 text-slate-800'
      }`}>
        
        {/* Toggle Theme in Auth screen */}
        <button
          onClick={() => setIsDark(!isDark)}
          className={`absolute top-4 right-4 p-2 rounded-lg border transition ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          aria-label="Toggle Theme"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Brand Header */}
        <div className="flex items-center justify-center gap-4 mb-8 select-none">
          <MeridianLogo className="w-14 h-14" />
          <div className="text-left">
            <h1 className={`text-3xl font-bold tracking-wide font-sans ${isDark ? 'text-slate-50' : 'text-slate-900'}`}>
              Meridian
            </h1>
            <p className={`text-[10px] uppercase tracking-widest font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Plan your meridian.
            </p>
          </div>
        </div>

        {/* Auth Glass Card */}
        <div className={`w-full max-w-sm border rounded-3xl p-6 md:p-8 shadow-2xl transition-all ${
          isDark ? 'bg-slate-900/60 border-slate-800/80' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center gap-2 mb-6">
            {authScreen === 'login' ? (
              <>
                <LogIn size={18} className="text-blue-500" />
                <h2 className="text-lg font-bold font-mono">USER SIGN IN</h2>
              </>
            ) : (
              <>
                <UserPlus size={18} className="text-blue-500" />
                <h2 className="text-lg font-bold font-mono">NEW SIGN UP</h2>
              </>
            )}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 font-mono block mb-1">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                  placeholder="Type username..."
                  className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium ${
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            {/* Email (Visible only on Signup) */}
            {authScreen === 'signup' && (
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 font-mono block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Mail size={14} />
                  </span>
                  <input
                    type="email"
                    required
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    placeholder="name@email.com"
                    className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Password */}
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 font-mono block mb-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock size={14} />
                </span>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="Enter secure password..."
                  className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium ${
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            {/* Error Message */}
            {authError && (
              <p className="text-[10px] text-red-500 font-semibold font-mono text-center bg-red-500/5 py-1 px-2 border border-red-500/10 rounded">
                ⚠️ {authError}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition shadow-lg shadow-blue-500/20 active:scale-[0.98]"
            >
              {authScreen === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Toggle Screens */}
          <div className="mt-6 text-center text-xs">
            {authScreen === 'login' ? (
              <p className="text-slate-450">
                New to Meridian?{' '}
                <button
                  onClick={() => {
                    setAuthScreen('signup');
                    setAuthError('');
                  }}
                  className="text-blue-500 hover:underline font-bold"
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p className="text-slate-450">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setAuthScreen('login');
                    setAuthError('');
                  }}
                  className="text-blue-500 hover:underline font-bold"
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>
        </div>
        
        {/* Simple Footer */}
        <footer className={`text-center mt-12 text-[9px] font-mono tracking-widest uppercase opacity-40`}>
          MERIDIAN PLANNING SYSTEM • AUTH SERVICE SIMULATOR
        </footer>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col transition-colors duration-200 ${
      isDark ? 'bg-[#090b0e] text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      {/* Premium Header Dashboard */}
      <header className={`border-b px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-colors duration-200 ${
        isDark ? 'border-slate-900 bg-slate-950/40 backdrop-blur' : 'border-slate-200 bg-white shadow-sm'
      }`}>
        <div className="flex items-center gap-3">
          <MeridianLogo className="w-9 h-9" />
          <div>
            <h1 className={`text-xl font-bold tracking-wide font-sans ${isDark ? 'text-slate-50' : 'text-slate-900'}`}>Meridian</h1>
            <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-450'}`}>Plan your meridian.</p>
          </div>
        </div>

        {/* Date Selector Navigation */}
        <div className="flex items-center gap-2">
          {/* User Session Bar */}
          <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border mr-1 font-mono text-[10px] uppercase font-bold transition ${
            isDark ? 'bg-slate-950/60 border-slate-900 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}>
            <User size={10} className="text-blue-500" />
            <span className="max-w-[70px] truncate">{currentUser.username}</span>
            <button
              onClick={() => setCurrentUser(null)}
              className={`p-1 rounded hover:bg-red-500/10 text-red-500 transition ml-1`}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={10} />
            </button>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setIsDark(!isDark)}
            className={`p-2 rounded-lg border transition mr-2 ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button
            onClick={() => shiftDate(-1)}
            className={`p-2 rounded-lg border transition ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-200/80'
            }`}
            aria-label="Previous day"
          >
            <ChevronLeft size={16} />
          </button>
          
          <button
            onClick={() => setSelectedDate(getTodayStr(currentTime))}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            Today
          </button>

          {/* Hidden HTML5 Native Picker, Triggers on Click */}
          <div className="relative">
            <button
              onClick={() => dateInputRef.current && dateInputRef.current.showPicker()}
              className={`px-4 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-2 transition ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100 hover:bg-slate-800'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <CalendarIcon size={14} className="text-blue-505" />
              <span>{formatHumanDate(selectedDate)}</span>
            </button>
            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="absolute inset-0 opacity-0 pointer-events-none w-0 h-0"
            />
          </div>

          <button
            onClick={() => shiftDate(1)}
            className={`p-2 rounded-lg border transition ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-850'
            }`}
            aria-label="Next day"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </header>

      {/* Inline Week Calendar View */}
      <section className={`border-b py-3 px-6 flex justify-center overflow-x-auto transition-colors duration-200 ${
        isDark ? 'bg-slate-950/20 border-slate-900' : 'bg-slate-100/50 border-slate-200'
      }`}>
        <div className="flex gap-2 max-w-full">
          {getWeekDays().map((dayStr) => {
            const dateObj = new Date(dayStr + 'T00:00:00');
            const isSelected = dayStr === selectedDate;
            const isToday = dayStr === getTodayStr(currentTime);
            const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNum = dateObj.getDate();
            const hasTasks = tasksByDate[dayStr] && tasksByDate[dayStr].length > 0;

            return (
              <button
                key={dayStr}
                onClick={() => {
                  setSelectedDate(dayStr);
                  selectTask(null);
                }}
                className={`w-14 h-16 rounded-xl flex flex-col items-center justify-center transition-all relative border ${
                  isSelected
                    ? isDark
                      ? 'bg-blue-900/20 border-blue-500 text-blue-200 shadow-md'
                      : 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                    : isDark
                    ? 'bg-slate-950/40 border-slate-900/80 text-slate-400 hover:border-slate-800 hover:text-slate-300'
                    : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <span className="text-[10px] uppercase font-bold tracking-wider">{weekday}</span>
                <span className={`text-base font-bold font-mono mt-1 ${isToday && !isSelected ? 'text-blue-500' : ''}`}>
                  {dayNum}
                </span>
                
                {/* Has Tasks Indicator Dot */}
                {hasTasks && (
                  <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1.5 ${
                    isSelected ? 'bg-blue-500 animate-pulse' : 'bg-slate-400'
                  }`} />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Core Layout: Instrument Dial + Task Timeline */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start justify-center">
        
        {/* Clock Instrument Display Area */}
        <section className={`col-span-1 lg:col-span-7 flex flex-col items-center justify-center border rounded-3xl p-6 md:p-8 min-h-[480px] shadow-inner relative transition-colors duration-200 ${
          isDark ? 'bg-slate-950/20 border-slate-900' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          
          {/* Label indicators */}
          <div className="absolute top-4 left-6 flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <span className="w-2 h-2 rounded-full border border-slate-400" />
            <span>INNER = AM (00:00 - 11:59)</span>
          </div>
          <div className="absolute top-9 left-6 flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <span className="w-2.5 h-2.5 rounded-full border border-slate-400" />
            <span>OUTER = PM (12:00 - 23:59)</span>
          </div>

          <div className="relative w-[400px] h-[400px] select-none touch-none">
            {/* Main Instrument Dial SVG */}
            <svg
              ref={svgRef}
              width="400"
              height="400"
              viewBox="0 0 400 400"
              className="overflow-visible cursor-crosshair"
              onPointerDown={handleSvgPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={handleSvgPointerUp}
            >
              {/* Definitions for glow filters */}
              <defs>
                <filter id="task-glow-filter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="now-hand-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Instrument Face Background */}
              <circle
                cx="200"
                cy="200"
                r="192"
                className={`transition-colors duration-200 ${
                  isDark ? 'fill-[#0d1014] stroke-[#171e27]' : 'fill-white stroke-slate-200'
                }`}
                strokeWidth="2"
              />
              <circle
                cx="200"
                cy="200"
                r="185"
                className={`transition-colors duration-200 ${
                  isDark ? 'fill-[#0a0c10] stroke-[#121820]' : 'fill-white stroke-slate-100'
                }`}
                strokeWidth="1"
              />
              
              {/* Concentric Ring Track Grids */}
              {/* AM Ring Grid Line Tracks */}
              <circle cx="200" cy="200" r="135" fill="none" className={isDark ? 'stroke-[#121820]' : 'stroke-slate-100'} strokeWidth="1" />
              <circle cx="200" cy="200" r="100" fill="none" className={isDark ? 'stroke-[#121820]' : 'stroke-slate-100'} strokeWidth="1" />
              <circle cx="200" cy="200" r="117.5" fill="none" className={isDark ? 'stroke-[#121820]' : 'stroke-slate-100'} strokeWidth="1" strokeDasharray="2 4" />

              {/* PM Ring Grid Line Tracks */}
              <circle cx="200" cy="200" r="180" fill="none" className={isDark ? 'stroke-[#171e26]' : 'stroke-slate-200/60'} strokeWidth="1" />
              <circle cx="200" cy="200" r="145" fill="none" className={isDark ? 'stroke-[#171e26]' : 'stroke-slate-200/60'} strokeWidth="1" strokeDasharray="1" />
              <circle cx="200" cy="200" r="162.5" fill="none" className={isDark ? 'stroke-[#171e26]' : 'stroke-slate-200/60'} strokeWidth="1" strokeDasharray="2 4" />
              
              {/* Split separator Ring Grid */}
              <circle cx="200" cy="200" r="140" fill="none" className={isDark ? 'stroke-[#1f2937]' : 'stroke-slate-300'} strokeWidth="1.5" />

              {/* Center decorative dial knob */}
              <circle
                cx="200"
                cy="200"
                r="8"
                className={`transition-colors duration-200 ${
                  isDark ? 'fill-[#1e293b] stroke-[#0f172a]' : 'fill-slate-100 stroke-slate-300'
                }`}
                strokeWidth="1"
              />

              {/* Dial Rings Typographic Labels */}
              <text x="200" y="124" textAnchor="middle" dominantBaseline="middle" className={`text-[8px] font-bold font-mono tracking-[0.2em] pointer-events-none transition-colors duration-200 ${
                isDark ? 'fill-slate-700' : 'fill-slate-300'
              }`}>AM ZONE</text>
              <text x="200" y="74" textAnchor="middle" dominantBaseline="middle" className={`text-[8px] font-bold font-mono tracking-[0.2em] pointer-events-none transition-colors duration-200 ${
                isDark ? 'fill-slate-650' : 'fill-slate-400/80'
              }`}>PM ZONE</text>

              {/* Hour Grid Marks (0 - 11 representing clock intervals) */}
              {(() => {
                const hourMarks = [];
                for (let h = 0; h < 12; h++) {
                  const angle = h * 30;
                  const isMajor = h % 3 === 0;

                  // AM ticks
                  const amS = polarToXY(CX, CY, 100, angle);
                  const amE = polarToXY(CX, CY, 135, angle);
                  hourMarks.push(
                    <line
                      key={`am-mark-${h}`}
                      x1={amS.x}
                      y1={amS.y}
                      x2={amE.x}
                      y2={amE.y}
                      stroke={isDark ? (isMajor ? '#334155' : '#1e293b') : (isMajor ? '#cbd5e1' : '#f1f5f9')}
                      strokeWidth={isMajor ? 1.5 : 1}
                      className="pointer-events-none"
                    />
                  );

                  // PM ticks
                  const pmS = polarToXY(CX, CY, 145, angle);
                  const pmE = polarToXY(CX, CY, 180, angle);
                  hourMarks.push(
                    <line
                      key={`pm-mark-${h}`}
                      x1={pmS.x}
                      y1={pmS.y}
                      x2={pmE.x}
                      y2={pmE.y}
                      stroke={isDark ? (isMajor ? '#475569' : '#334155') : (isMajor ? '#94a3b8' : '#cbd5e1')}
                      strokeWidth={isMajor ? 1.5 : 1}
                      className="pointer-events-none"
                    />
                  );
                }
                return hourMarks;
              })()}

              {/* Render all 12 numerals for AM and PM rings */}
              {(() => {
                const numerals = [];
                for (let h = 1; h <= 12; h++) {
                  const angle = (h % 12) * 30;
                  const posAM = polarToXY(CX, CY, 88, angle);
                  const posPM = polarToXY(CX, CY, 192, angle);
                  numerals.push(
                    <g key={`num-${h}`} className={`font-mono text-[7.5px] font-bold pointer-events-none select-none transition-colors duration-200 ${
                      isDark ? 'fill-slate-500' : 'fill-slate-400'
                    }`}>
                      <text x={posAM.x} y={posAM.y} textAnchor="middle" dominantBaseline="middle">{h}</text>
                      <text x={posPM.x} y={posPM.y} textAnchor="middle" dominantBaseline="middle">{h}</text>
                    </g>
                  );
                }
                return numerals;
              })()}

              {/* -------------------- RENDER TASKS ARCS -------------------- */}
              {activeTasks.map((task) => {
                const isDraggingThis = dragState && dragState.taskId === task.id;
                
                // Read from preview coordinates during real-time dragging
                const startM = isDraggingThis ? dragPreview.startMinutes : task.startMinutes;
                const endM = isDraggingThis ? dragPreview.endMinutes : task.endMinutes;
                
                const isPM = startM >= 720;
                const isSelected = task.id === selectedTaskId;
                const isHovered = task.id === hoveredTaskId;
                const isCurrent = activeNowTask && activeNowTask.id === task.id;
                
                const colorConfig = COLOR_MAP[task.colorId] || COLOR_OPTIONS[1];
                const isBlocked = isDraggingThis && dragPreview.isBlocked;
                
                const pathStr = describeArc(CX, CY, startM, endM, isPM);
                
                // Color formatting
                let fillColor = isBlocked ? 'rgba(239, 68, 68, 0.25)' : `${colorConfig.hex}25`;
                let strokeColor = isBlocked ? '#ef4444' : colorConfig.hex;

                if (isSelected || isHovered) {
                  fillColor = isBlocked ? 'rgba(239, 68, 68, 0.4)' : `${colorConfig.hex}40`;
                }
                
                // Position calculations for inner-arc icon overlay
                const startAngle = (startM % 720) * 0.5;
                const endAngle = (endM % 720) * 0.5;
                let midAngle = (startAngle + endAngle) / 2;
                if (endAngle < startAngle) {
                  midAngle = (startAngle + endAngle + 360) / 2;
                }
                
                const { rOut, rIn } = getRadii(isPM);
                const rMid = (rOut + rIn) / 2;
                const iconPos = polarToXY(CX, CY, rMid, midAngle);
                
                // Only show icons inside task arcs if duration is wide enough (>= 45 min)
                const showDialIcon = (endM - startM) >= 45;
                const IconComponent = ICONS[task.icon] || Briefcase;

                return (
                  <g key={task.id}>
                    {/* Glowing Filter Path underneath */}
                    {(isSelected || isHovered || isCurrent) && (
                      <path
                        d={pathStr}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="10"
                        opacity="0.3"
                        filter="url(#task-glow-filter)"
                        className="pointer-events-none"
                      />
                    )}

                    {/* Core sector block */}
                    <path
                      d={pathStr}
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      tabIndex="0"
                      onKeyDown={(e) => handleKeyDown(e, task)}
                      onPointerDown={(e) => handleTaskPointerDown(e, task)}
                      onMouseEnter={() => setHoveredTaskId(task.id)}
                      onMouseLeave={() => setHoveredTaskId(null)}
                      data-task-path
                      className={`transition-all duration-75 outline-none cursor-grab focus-visible:stroke-white focus-visible:stroke-2 ${
                        isDraggingThis ? 'cursor-grabbing opacity-90' : ''
                      }`}
                      style={{
                        '--glow-color': colorConfig.hex,
                      }}
                    />

                    {/* Radial Center Icon inside sector */}
                    {showDialIcon && !isBlocked && (
                      <foreignObject
                        x={iconPos.x - 7}
                        y={iconPos.y - 7}
                        width="14"
                        height="14"
                        className="pointer-events-none select-none overflow-visible"
                      >
                        <div className="flex items-center justify-center text-white w-full h-full drop-shadow">
                          <IconComponent size={10} className="stroke-[2.5]" style={{ color: colorConfig.hex }} />
                        </div>
                      </foreignObject>
                    )}

                    {/* small custom × delete button on selected item arc */}
                    {isSelected && !isDraggingThis && (
                      <g
                        className="cursor-pointer group"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteTask(task.id);
                        }}
                      >
                        {(() => {
                          const xRadius = rOut + 10;
                          const xPos = polarToXY(CX, CY, xRadius, midAngle);
                          return (
                            <>
                              <circle
                                cx={xPos.x}
                                cy={xPos.y}
                                r="6"
                                fill="#ef4444"
                                className="group-hover:fill-red-650 transition"
                              />
                              <path
                                d={`M ${xPos.x - 2.5} ${xPos.y - 2.5} L ${xPos.x + 2.5} ${xPos.y + 2.5} M ${xPos.x + 2.5} ${xPos.y - 2.5} L ${xPos.x - 2.5} ${xPos.y + 2.5}`}
                                stroke="white"
                                strokeWidth="1"
                                strokeLinecap="round"
                              />
                            </>
                          );
                        })()}
                      </g>
                    )}

                    {/* Resize Handle Grips (Visible only when selected) */}
                    {isSelected && !isDraggingThis && (
                      <g>
                        {/* Start Grab Handle */}
                        {(() => {
                          const startHandlePos = polarToXY(CX, CY, rMid, startAngle);
                          return (
                            <circle
                              cx={startHandlePos.x}
                              cy={startHandlePos.y}
                              r="5.5"
                              fill="white"
                              stroke={strokeColor}
                              strokeWidth="2"
                              data-handle="start"
                              onPointerDown={(e) => handleHandlePointerDown(e, task, 'start')}
                              className="cursor-ns-resize shadow-md hover:scale-125 transition-transform duration-75 touch-none"
                              title="Drag start handle"
                            />
                          );
                        })()}

                        {/* End Grab Handle */}
                        {(() => {
                          const endHandlePos = polarToXY(CX, CY, rMid, endAngle);
                          return (
                            <circle
                              cx={endHandlePos.x}
                              cy={endHandlePos.y}
                              r="5.5"
                              fill="white"
                              stroke={strokeColor}
                              strokeWidth="2"
                              data-handle="end"
                              onPointerDown={(e) => handleHandlePointerDown(e, task, 'end')}
                              className="cursor-ns-resize shadow-md hover:scale-125 transition-transform duration-75 touch-none"
                              title="Drag end handle"
                            />
                          );
                        })()}
                      </g>
                    )}
                  </g>
                );
              })}

              {/* -------------------- DRAG TO CREATE PREVIEW ARC -------------------- */}
              {dragPreview && !dragPreview.taskId && (
                <path
                  d={describeArc(CX, CY, dragPreview.startMinutes, dragPreview.endMinutes, dragPreview.isPM)}
                  fill={dragPreview.isBlocked ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)'}
                  stroke={dragPreview.isBlocked ? '#ef4444' : '#60a5fa'}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  className="pointer-events-none"
                />
              )}

              {/* -------------------- CLOCK HANDS (HOUR, MINUTE, SECOND) -------------------- */}
              {isTodaySelected && (
                <g className="pointer-events-none">
                  {/* 1. Minute Hand */}
                  <line
                    x1={CX}
                    y1={CY}
                    x2={minutePos.x}
                    y2={minutePos.y}
                    stroke={isDark ? '#cbd5e1' : '#475569'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity="0.8"
                  />

                  {/* 2. Hour / Now Hand (Glowing) */}
                  <line
                    x1={CX}
                    y1={CY}
                    x2={nowPos.x}
                    y2={nowPos.y}
                    stroke="#f97316"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    filter="url(#now-hand-glow)"
                  />
                  <circle cx={nowPos.x} cy={nowPos.y} r="3.5" fill="#f97316" className="shadow-lg shadow-orange-500/50" />

                  {/* 3. Smooth Sweeping Second Hand (with counter-balance) */}
                  <line
                    x1={secondBackPos.x}
                    y1={secondBackPos.y}
                    x2={secondPos.x}
                    y2={secondPos.y}
                    stroke="#ef4444"
                    strokeWidth="1"
                  />
                  {/* Red Center Pin */}
                  <circle cx={CX} cy={CY} r="4" fill="#ef4444" />
                  <circle cx={CX} cy={CY} r="1.5" fill="#ffffff" />
                </g>
              )}
            </svg>

            {/* -------------------- ANCHORED POPULAR EDIT DIALOG -------------------- */}
            {selectedTask && popoverPos && !dragState && (() => {
              const isPM = selectedTask.startMinutes >= 720;
              const timeOptions = getRingTimeOptions(isPM);
              const startOptions = timeOptions.filter(o => o.value < (isPM ? 1440 : 720));
              const endOptions = timeOptions.filter(o => o.value > selectedTask.startMinutes);
              const hasConflict = hasCollision(selectedTask.startMinutes, selectedTask.endMinutes, selectedTask.id);

              return (
                <div
                  style={{
                    position: 'absolute',
                    left: `${popoverPos.x}px`,
                    top: `${popoverPos.y}px`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 50,
                  }}
                  className={`w-72 border rounded-2xl p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-100 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 text-slate-800'
                  }`}
                >
                  {/* Header title */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">
                      {selectedTask.isNew ? 'Create New Task' : 'Edit Task'}
                    </span>
                    <button
                      onClick={handleCloseEditor}
                      className={`p-1 rounded-md transition ${
                        isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {/* Event Name Input */}
                  <input
                    type="text"
                    value={selectedTask.title}
                    onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                    placeholder="Task title..."
                    className={`w-full border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 mb-3 font-medium ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-200 placeholder-slate-700' : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400'
                    }`}
                  />

                  {/* Edit Time select Dropdowns */}
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1">
                        Start Time
                      </label>
                      <select
                        value={selectedTask.startMinutes}
                        onChange={(e) => handleTimeChange('start', parseInt(e.target.value))}
                        className={`w-full border rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500 font-mono font-bold ${
                          isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        {startOptions.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1">
                        End Time
                      </label>
                      <select
                        value={selectedTask.endMinutes}
                        onChange={(e) => handleTimeChange('end', parseInt(e.target.value))}
                        className={`w-full border rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-blue-500 font-mono font-bold ${
                          isDark ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      >
                        {endOptions.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Conflict alert indicator */}
                  {hasConflict && (
                    <div className="text-[9px] text-red-500 font-semibold font-mono mb-3 flex items-center gap-1 bg-red-500/5 px-2 py-1 rounded border border-red-500/10">
                      <span>⚠️ Selected times overlap an existing slot</span>
                    </div>
                  )}

                  {/* Color Palette Grid */}
                  <div className="mb-3.5">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1.5">
                      Color ID
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => updateTask(selectedTask.id, { colorId: c.id })}
                          style={{ backgroundColor: c.hex }}
                          className={`h-6 rounded-full flex items-center justify-center relative transition-transform hover:scale-110 ${
                            selectedTask.colorId === c.id
                              ? isDark
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-105'
                                : 'ring-2 ring-slate-800 ring-offset-2 ring-offset-white scale-105'
                              : ''
                          }`}
                          title={c.name}
                        >
                          {selectedTask.colorId === c.id && <Check size={10} className="text-slate-950 font-bold" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Icon Grid Picker */}
                  <div className="mb-3.5">
                    <label className="text-[9px] uppercase font-bold text-slate-400 font-mono block mb-1.5">
                      Icon Selector
                    </label>
                    <div className="grid grid-cols-6 gap-1.5">
                      {Object.keys(ICONS).map((name) => {
                        const IconComp = ICONS[name];
                        const isSelected = selectedTask.icon === name;
                        return (
                          <button
                            key={name}
                            onClick={() => updateTask(selectedTask.id, { icon: name })}
                            className={`h-7 rounded-lg flex items-center justify-center border transition ${
                              isSelected
                                ? isDark
                                  ? 'bg-slate-800 border-blue-500 text-blue-400'
                                  : 'bg-blue-50 border-blue-500 text-blue-600'
                                : isDark
                                ? 'bg-slate-950/40 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700'
                                : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-850 hover:border-slate-300'
                            }`}
                          >
                            <IconComp size={12} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions: Delete and Save/Confirm */}
                  <div className={`flex gap-2 border-t pt-3 ${isDark ? 'border-slate-800/80' : 'border-slate-100'}`}>
                    <button
                      onClick={() => deleteTask(selectedTask.id)}
                      className="flex-1 py-1.5 rounded-lg border border-red-500/20 text-[10px] font-bold text-red-500 hover:bg-red-500/10 transition flex items-center justify-center gap-1.5"
                    >
                      <Trash2 size={12} />
                      <span>Delete Task</span>
                    </button>
                    
                    <button
                      onClick={handleSaveTask}
                      disabled={hasConflict}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold text-white transition flex items-center justify-center gap-1.5 ${
                        hasConflict
                          ? 'bg-slate-700 cursor-not-allowed opacity-50'
                          : 'bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] shadow-md shadow-emerald-600/10'
                      }`}
                    >
                      <Check size={12} />
                      <span>{selectedTask.isNew ? 'Create Task' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </section>

        {/* Task Timeline side panel */}
        <section className={`col-span-1 lg:col-span-5 flex flex-col border rounded-3xl p-4 md:p-6 shadow-lg min-h-[480px] transition-colors duration-200 ${
          isDark ? 'bg-slate-950/20 border-slate-900' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          
          <div className={`flex items-center justify-between border-b pb-4 mb-4 ${isDark ? 'border-slate-900' : 'border-slate-100'}`}>
            <div>
              <h2 className={`text-lg font-bold tracking-tight font-mono ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>TIMELINE</h2>
              <p className={`text-[10px] uppercase tracking-widest font-mono ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Day Schedule Overview</p>
            </div>
            
            <button
              onClick={() => {
                if (activeTasks.length > 0) {
                  setShowClearConfirm(true);
                }
              }}
              disabled={activeTasks.length === 0}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold font-mono transition ${
                activeTasks.length === 0
                  ? isDark
                    ? 'border-slate-800/50 text-slate-700 cursor-not-allowed'
                    : 'border-slate-100 text-slate-300 cursor-not-allowed'
                  : 'border-red-950/50 text-red-500 hover:bg-red-50/10 hover:border-red-500 transition'
              }`}
            >
              Clear Day
            </button>
          </div>

          {/* List Content */}
          <div className="flex-1 overflow-y-auto space-y-2 max-h-[320px] lg:max-h-[380px] pr-1">
            {activeTasks.length === 0 ? (
              <div className="h-[240px] flex flex-col items-center justify-center text-center text-slate-400 px-4">
                <Clock size={36} className="text-slate-355 mb-2 stroke-[1.5]" />
                <p className="text-xs font-semibold">No planned tasks scheduled</p>
                <p className="text-[10px] mt-1 text-slate-450 max-w-[200px]">
                  Press and drag clockwise on the clock AM or PM ring track to schedule a session.
                </p>
              </div>
            ) : (
              [...activeTasks]
                .sort((a, b) => a.startMinutes - b.startMinutes)
                .map((task) => {
                  const colorConfig = COLOR_MAP[task.colorId] || COLOR_OPTIONS[1];
                  const IconComp = ICONS[task.icon] || Briefcase;
                  const isSelected = task.id === selectedTaskId;
                  const isHovered = task.id === hoveredTaskId;
                  const isCurrent = activeNowTask && activeNowTask.id === task.id;

                  return (
                    <div
                      key={task.id}
                      onClick={() => {
                        selectTask(task.id === selectedTaskId ? null : task.id);
                      }}
                      onMouseEnter={() => setHoveredTaskId(task.id)}
                      onMouseLeave={() => setHoveredTaskId(null)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                        isSelected
                          ? isDark
                            ? 'bg-slate-900/60 border-blue-500/50 shadow-md text-slate-100'
                            : 'bg-blue-50 border-blue-200 shadow-sm text-slate-800 font-medium'
                          : isHovered
                          ? isDark
                            ? 'bg-slate-900/30 border-slate-800/80 text-slate-200'
                            : 'bg-slate-55 border-slate-200 text-slate-800'
                          : isDark
                          ? 'bg-slate-955/30 border-slate-900/60 text-slate-400 hover:border-slate-800'
                          : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Icon holder with matched background color */}
                        <div
                          style={{
                            backgroundColor: `${colorConfig.hex}15`,
                            borderColor: `${colorConfig.hex}30`,
                            color: colorConfig.hex,
                          }}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center border`}
                        >
                          <IconComp size={14} className="stroke-[2.5]" />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className={`text-xs font-bold ${
                              isSelected
                                ? isDark ? 'text-slate-100' : 'text-slate-900'
                                : isDark ? 'text-slate-300' : 'text-slate-700'
                            }`}>
                              {task.title || 'New Event'}
                            </h3>
                            {isCurrent && (
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 active-task-glow" style={{ '--glow-color': '#f97316' }} title="Current activity" />
                            )}
                          </div>
                          
                          <p className={`text-[10px] font-mono mt-0.5 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                            {formatTime(task.startMinutes)} – {formatTime(task.endMinutes)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                          isDark ? 'bg-slate-900/60 border-slate-800/80 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}>
                          {formatDuration(task.startMinutes, task.endMinutes)}
                        </span>
                      </div>
                    </div>
                  );
                })
            )}
          </div>

          {/* Core summary Stats */}
          <div className={`border-t pt-4 mt-4 grid grid-cols-2 gap-4 text-center font-mono ${isDark ? 'border-slate-900' : 'border-slate-100'}`}>
            <div className={`border p-2.5 rounded-xl ${isDark ? 'bg-slate-950/40 border-slate-900/50' : 'bg-slate-55 border-slate-200'}`}>
              <span className="text-[9px] uppercase font-bold text-slate-405 block mb-1">Scheduled Hours</span>
              <span className="text-sm font-bold text-blue-500">{formattedScheduledHours}</span>
            </div>
            <div className={`border p-2.5 rounded-xl ${isDark ? 'bg-slate-955/40 border-slate-900/50' : 'bg-slate-55 border-slate-200'}`}>
              <span className="text-[9px] uppercase font-bold text-slate-405 block mb-1">Free Time remaining</span>
              <span className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{formattedFreeHours}</span>
            </div>
          </div>
        </section>
      </main>

      {/* Confirmation Modal overlay for Clear Day */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className={`w-full max-w-sm border rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-150 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 text-slate-850'
          }`}>
            <h3 className={`text-base font-bold font-mono mb-2 ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>CLEAR SCHEDULE</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Are you sure you want to clear all tasks planned for <strong className={`${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{formatHumanDate(selectedDate)}</strong>? This action is permanent and cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className={`flex-1 py-2 rounded-xl border text-xs font-semibold transition ${
                  isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setTasksByDate(prev => ({ ...prev, [selectedDate]: [] }));
                  selectTask(null);
                  setShowClearConfirm(false);
                }}
                className="flex-1 py-2 rounded-xl bg-red-650 text-xs font-semibold text-white hover:bg-red-500 transition shadow-lg shadow-red-500/20"
              >
                Clear Day
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simple accessible Footer bar info */}
      <footer className={`text-center py-4 border-t text-[10px] font-mono uppercase tracking-wider transition-colors duration-200 ${
        isDark ? 'border-slate-900 text-slate-600' : 'border-slate-200 text-slate-400'
      }`}>
        MERIDIAN PLANNING SYSTEM • V1.0 • mac os build
      </footer>
    </div>
  );
}

export default App;
