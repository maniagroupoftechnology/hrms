import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Attendance from "./Attendance";
import Leave from "./Leave";
import Task from "./Task";
import dayjs from "dayjs";

// Premium Icons - Employee-focused
export const premiumIcons = {
  dashboard: "📊",
  attendance: "⏰",
  leave: "🏖️",
  tasks: "✅",
  holidays: "🎉",
  profile: "👤",
  logout: "🚪"
};

// Color Themes with better text visibility
export const colorThemes = {
  darkSlate: {
    page: 'bg-slate-100',
    sidebar: 'bg-gray-900 border-r border-gray-700',
    header: 'bg-gray-900 border-b border-gray-700',
    card: 'bg-white border border-gray-300 shadow-lg',
    accent: 'from-gray-800 to-gray-900',
    stats: 'bg-white',
    text: {
      primary: 'text-gray-900 font-semibold',
      secondary: 'text-gray-700 font-medium',
      accent: 'text-gray-600'
    },
    button: {
      primary: 'bg-gray-800 hover:bg-gray-900 text-white font-semibold',
      secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium',
      logout: 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-400 font-semibold'
    }
  }
};

// ProfileImage Component - Extracted and Memoized Properly
function ProfileImage({ context, className = "w-10 h-10", profilePicUrl, imageErrors, theme, getInitials, user, handleImageError, handleImageLoad }) {
  const hasError = imageErrors[context];

  if (!profilePicUrl || hasError) {
    return (
      <div className={`${className} bg-gradient-to-r ${theme.accent} rounded-lg flex items-center justify-center shadow-md`}>
        <span className="text-white font-bold text-sm">
          {getInitials(user?.name)}
        </span>
      </div>
    );
  }

  return (
    <img
      key={profilePicUrl} // Stabilizes mount
      src={profilePicUrl}
      alt={user?.name || "Profile"}
      className={`${className} rounded-lg object-cover shadow-md`}
      onError={(e) => handleImageError(context, e)}
      onLoad={() => handleImageLoad(context)}
    />
  );
}

const MemoizedProfileImage = React.memo(ProfileImage);

export default function EmployeeDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('darkSlate');
  const [imageErrors, setImageErrors] = useState({});

  // Get user from AuthContext
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Static data for employee
  const [stats] = useState({
    present: 1,
    onLeave: 0,
    pendingTasks: 5,
    completedTasks: 20,
    totalProjects: 8
  });

  const [recentActivity] = useState([
    {
      icon: premiumIcons.tasks,
      title: "Task Completed Today",
      description: "Completed: Daily Report",
      time: "14:30",
      type: "success"
    },
    {
      icon: premiumIcons.leave,
      title: "Leave Request Submitted",
      description: "Your leave for next week",
      time: "11:15",
      type: "info"
    },
    {
      icon: premiumIcons.attendance,
      title: "Marked Present",
      description: "Attendance recorded for today",
      time: "09:00",
      type: "success"
    }
  ]);

  const [upcomingDeadlines] = useState([
    {
      id: 1,
      project: "Project Alpha",
      task: "Review Documents",
      dueDate: "Today",
      status: "high",
      progress: 75
    },
    {
      id: 2,
      project: "Project Beta",
      task: "Submit Feedback",
      dueDate: "Tomorrow",
      status: "medium",
      progress: 40
    }
  ]);

  const [notificationCounts] = useState({
    tasks: 5,
    leave: 1
  });

  const [attendanceDropdownOpen, setAttendanceDropdownOpen] = useState(false);
  const [tasksDropdownOpen, setTasksDropdownOpen] = useState(false);
  const sidebarRef = useRef(null);
  const attendanceDropdownRef = useRef(null);
  const tasksDropdownRef = useRef(null);
  const theme = colorThemes[currentTheme];

  // Memoized profile pic URL (computed once, stable reference)
  const profilePicUrl = useMemo(() => {
    if (!user?.profile_pic) return null;
    const profilePic = user.profile_pic.trim();
    // If it's already a full URL, return as is
    if (profilePic.startsWith('http')) {
      return profilePic;
    }
    // Remove leading slash if present
    const cleanPath = profilePic.replace(/^\/+/, '');
    // Construct URL for backend server
    return `http://localhost:5000/uploads/${cleanPath}`;
  }, [user?.profile_pic]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
      if (attendanceDropdownRef.current && !attendanceDropdownRef.current.contains(event.target)) {
        setAttendanceDropdownOpen(false);
      }
      if (tasksDropdownRef.current && !tasksDropdownRef.current.contains(event.target)) {
        setTasksDropdownOpen(false);
      }
    };
   
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Auto-open dropdowns based on activeSection
  useEffect(() => {
    // For Attendance
    if (activeSection === 'attendance' || activeSection === 'today-present' || activeSection === 'on-leave') {
      setAttendanceDropdownOpen(true);
    } else {
      setAttendanceDropdownOpen(false);
    }
    // For Tasks
    if (activeSection === 'tasks' || activeSection === 'pending-tasks' || activeSection === 'completed-tasks' || activeSection === 'upcoming-deadlines') {
      setTasksDropdownOpen(true);
    } else {
      setTasksDropdownOpen(false);
    }
  }, [activeSection]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);

  const handleNavClick = useCallback((section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setAttendanceDropdownOpen(false);
    setTasksDropdownOpen(false);
  }, []);

  const toggleAttendanceDropdown = useCallback(() => {
    setAttendanceDropdownOpen(prev => !prev);
    setTasksDropdownOpen(false);
  }, []);

  const toggleTasksDropdown = useCallback(() => {
    setTasksDropdownOpen(prev => !prev);
    setAttendanceDropdownOpen(false);
  }, []);

  // Stable state updater for image errors (only update if changed)
  const updateImageError = useCallback((context, hasError) => {
    setImageErrors(prev => {
      if (prev[context] === hasError) return prev; // No-op if unchanged
      return { ...prev, [context]: hasError };
    });
  }, []);

  // Handle image error
  const handleImageError = useCallback((context, e) => {
    console.error(`Image error in ${context}:`, e.target.src);
    updateImageError(context, true);
  }, [updateImageError]);

  // Handle image load success
  const handleImageLoad = useCallback((context) => {
    console.log(`Image loaded successfully in ${context}`);
    updateImageError(context, false);
  }, [updateImageError]);

  const renderContent = useCallback(() => {
    switch (activeSection) {
      case "dashboard":
        return (
          <EmployeeDashboardOverview
            stats={stats}
            recentActivity={recentActivity}
            upcomingDeadlines={upcomingDeadlines}
            theme={theme}
            setActiveSection={setActiveSection}
          />
        );
      case "attendance":
      case "today-present":
      case "on-leave":
        return <Attendance />;
      case "leave":
        return <Leave />;
      case "tasks":
      case "pending-tasks":
      case "completed-tasks":
      case "upcoming-deadlines":
        return <Task />;
      case "holidays":
        return <div className={`${theme.card} p-6`}>Holidays Content Here</div>;
      default:
        return (
          <EmployeeDashboardOverview
            stats={stats}
            recentActivity={recentActivity}
            upcomingDeadlines={upcomingDeadlines}
            theme={theme}
            setActiveSection={setActiveSection}
          />
        );
    }
  }, [activeSection, stats, recentActivity, upcomingDeadlines, theme, setActiveSection]);

  // Helper: Get initials for fallback
  const getInitials = useCallback((name) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }, []);

  // Memoized props for ProfileImage to prevent unnecessary re-renders
  const profileImageProps = useMemo(() => ({
    profilePicUrl,
    imageErrors,
    theme,
    getInitials,
    user,
    handleImageError,
    handleImageLoad
  }), [profilePicUrl, imageErrors, theme, getInitials, user, handleImageError, handleImageLoad]);

  return (
    <div className={`min-h-screen ${theme.page} flex`}>
      {/* Sidebar - Fixed Size with Better Text Visibility */}
      <div
        ref={sidebarRef}
        className={`fixed top-0 left-0 z-40 h-screen p-4 overflow-hidden transition-all duration-300 ${theme.sidebar} w-64 cursor-pointer flex flex-col ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } lg:translate-x-0 lg:z-40 lg:cursor-default`}
      >
        {/* Logo Section */}
        <div className="flex-shrink-0 flex items-center gap-3 mb-8 p-2">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md bg-white overflow-hidden">
            <span className="text-gray-900 font-bold text-lg">W</span>
          </div>
          <div>
            <h5 className="text-white font-bold text-lg">WorkFlow</h5>
            <p className="text-gray-400 text-xs">
              Employee Portal
            </p>
          </div>
        </div>
       
        {/* Navigation Menu - Scrollable */}
        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800 pr-2">
          <PremiumNavItem
            icon={premiumIcons.dashboard}
            label="Dashboard"
            active={activeSection === "dashboard"}
            onClick={() => handleNavClick("dashboard")}
            theme={theme}
          />
         
          {/* Attendance Dropdown */}
          <div ref={attendanceDropdownRef} className="relative">
            <button
              onClick={toggleAttendanceDropdown}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90 ${
                activeSection.startsWith('attendance') || activeSection === 'today-present' || activeSection === 'on-leave'
                  ? 'bg-white text-gray-900 shadow-md border-l-4 border-blue-500 font-semibold'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700 focus:bg-white focus:text-gray-900 font-medium'
              }`}
            >
              <span className={`text-lg transition-all duration-200 ${activeSection.startsWith('attendance') || activeSection === 'today-present' || activeSection === 'on-leave' ? 'scale-110' : 'group-hover:scale-110 group-focus:scale-110'}`}>
                {premiumIcons.attendance}
              </span>
              <span className="flex-1 text-left text-sm font-medium">Attendance</span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${attendanceDropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {/* Attendance Dropdown Menu */}
            {attendanceDropdownOpen && (
              <div className="ml-4 mt-1 space-y-1 bg-gray-800 rounded-lg p-2 shadow-lg">
                <DropdownNavItem
                  label="All Attendance"
                  active={activeSection === "attendance"}
                  onClick={() => handleNavClick("attendance")}
                  theme={theme}
                />
                <DropdownNavItem
                  label="Today Present"
                  active={activeSection === "today-present"}
                  onClick={() => handleNavClick("today-present")}
                  theme={theme}
                />
                <DropdownNavItem
                  label="On Leave"
                  active={activeSection === "on-leave"}
                  onClick={() => handleNavClick("on-leave")}
                  theme={theme}
                />
              </div>
            )}
          </div>
         
          {/* Tasks Dropdown */}
          <div ref={tasksDropdownRef} className="relative">
            <button
              onClick={toggleTasksDropdown}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90 ${
                activeSection.startsWith('tasks') || activeSection === 'pending-tasks' || activeSection === 'completed-tasks' || activeSection === 'upcoming-deadlines'
                  ? 'bg-white text-gray-900 shadow-md border-l-4 border-blue-500 font-semibold'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700 focus:bg-white focus:text-gray-900 font-medium'
              }`}
            >
              <span className={`text-lg transition-all duration-200 ${activeSection.startsWith('tasks') || activeSection === 'pending-tasks' || activeSection === 'completed-tasks' || activeSection === 'upcoming-deadlines' ? 'scale-110' : 'group-hover:scale-110 group-focus:scale-110'}`}>
                {premiumIcons.tasks}
              </span>
              <span className="flex-1 text-left text-sm font-medium">Tasks</span>
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${tasksDropdownOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {/* Tasks Dropdown Menu */}
            {tasksDropdownOpen && (
              <div className="ml-4 mt-1 space-y-1 bg-gray-800 rounded-lg p-2 shadow-lg">
                <DropdownNavItem
                  label="All Tasks"
                  active={activeSection === "tasks"}
                  onClick={() => handleNavClick("tasks")}
                  theme={theme}
                />
                <DropdownNavItem
                  label="Pending Tasks"
                  active={activeSection === "pending-tasks"}
                  onClick={() => handleNavClick("pending-tasks")}
                  theme={theme}
                />
                <DropdownNavItem
                  label="Upcoming Deadlines"
                  active={activeSection === "upcoming-deadlines"}
                  onClick={() => handleNavClick("upcoming-deadlines")}
                  theme={theme}
                />
                <DropdownNavItem
                  label="Completed Tasks"
                  active={activeSection === "completed-tasks"}
                  onClick={() => handleNavClick("completed-tasks")}
                  theme={theme}
                />
              </div>
            )}
          </div>
         
          <PremiumNavItem
            icon={premiumIcons.leave}
            label="Leave"
            active={activeSection === "leave"}
            onClick={() => handleNavClick("leave")}
            theme={theme}
            count={notificationCounts.leave}
          />
         
          <PremiumNavItem
            icon={premiumIcons.holidays}
            label="Holidays"
            active={activeSection === "holidays"}
            onClick={() => handleNavClick("holidays")}
            theme={theme}
          />
        </nav>
       
        {/* User Profile */}
        <div className="flex-shrink-0 mt-4 pt-4 border-t border-gray-700">
          <div className="rounded-xl p-3 border border-gray-700 bg-gray-800">
            <div className="flex items-center gap-3 mb-3">
              <MemoizedProfileImage context="sidebar" className="w-10 h-10" {...profileImageProps} />
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm truncate">{user?.name || "Employee"}</p>
                <p className="text-gray-400 text-xs capitalize truncate">{user?.designation || "Employee"}</p>
                <p className="text-gray-500 text-xs truncate">ID: {user?.id}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className={`w-full ${theme.button.logout} py-2 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90 focus:bg-gray-100`}
            >
              <span className="text-base">{premiumIcons.logout}</span>
              <span className="font-semibold">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
     
      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Header */}
        <header className={`${theme.header} shadow-sm z-30 sticky top-0`}>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className={`${theme.button.primary} p-2 rounded-lg transition-all duration-200 lg:hidden focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl font-bold text-white capitalize">
                  {activeSection === "today-present" ? "Today Present" :
                   activeSection === "on-leave" ? "On Leave" :
                   activeSection === "pending-tasks" ? "Pending Tasks" :
                   activeSection === "completed-tasks" ? "Completed Tasks" :
                   activeSection === "upcoming-deadlines" ? "Upcoming Deadlines" :
                   activeSection === "holidays" ? "Holidays" :
                   activeSection === "leave" ? "Leave" :
                   activeSection.replace(/([A-Z])/g, ' $1').trim()}
                </h1>
                <p className="text-gray-300 text-sm">
                  {dayjs().format('MMMM D, YYYY')}
                </p>
              </div>
            </div>
           
            <div className="flex items-center gap-3">
              {/* User Info */}
              <div className="flex items-center gap-2 rounded-lg p-2 border border-gray-700 bg-gray-800">
                <MemoizedProfileImage context="header" className="w-10 h-10" {...profileImageProps} />
                <div className="text-right">
                  <p className="font-semibold text-white text-sm">{user?.name}</p>
                  <p className="text-gray-300 text-xs capitalize">{user?.department || "Employee"}</p>
                </div>
              </div>
            </div>
          </div>
        </header>
       
        {/* Main Content Area */}
        <main className={`flex-1 p-6 ${theme.page} overflow-auto`}>
          {renderContent()}
        </main>
      </div>
     
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

// PremiumNavItem Component
function PremiumNavItem({ icon, label, active, onClick, theme, count }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90 ${
        active
          ? 'bg-white text-gray-900 shadow-md border-l-4 border-blue-500 font-semibold'
          : 'text-gray-300 hover:text-white hover:bg-gray-700 focus:bg-white focus:text-gray-900 font-medium'
      }`}
    >
      <span className={`text-lg transition-all duration-200 ${active ? 'scale-110' : 'group-hover:scale-110 group-focus:scale-110'}`}>
        {icon}
      </span>
      <span className="flex-1 text-left text-sm font-medium">{label}</span>
     
      {count > 0 && (
        <span className={`text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold ${
          active ? 'bg-red-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
}

// DropdownNavItem Component
function DropdownNavItem({ label, active, onClick, theme }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-90 ${
        active
          ? 'bg-blue-600 text-white shadow-md font-semibold'
          : 'text-gray-300 hover:text-white hover:bg-gray-700 focus:bg-white focus:text-gray-900 font-medium'
      }`}
    >
      <span className="flex-1 text-left text-sm font-medium">{label}</span>
    </button>
  );
}

// Employee Dashboard Overview
function EmployeeDashboardOverview({ stats, recentActivity, upcomingDeadlines, theme, setActiveSection }) {
  const handleOnLeaveClick = useCallback(() => {
    setActiveSection("on-leave");
  }, [setActiveSection]);
 
  const handlePresentTodayClick = useCallback(() => {
    setActiveSection("today-present");
  }, [setActiveSection]);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Present Today"
          value={stats.present}
          icon={premiumIcons.attendance}
          color="gray"
          theme={theme}
          onClick={handlePresentTodayClick}
          clickable={true}
        />
        <StatCard
          title="On Leave"
          value={stats.onLeave}
          icon={premiumIcons.leave}
          color="amber"
          theme={theme}
          onClick={handleOnLeaveClick}
          clickable={true}
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          icon={premiumIcons.tasks}
          color="amber"
          theme={theme}
          onClick={() => setActiveSection("pending-tasks")}
          clickable={true}
        />
        <StatCard
          title="Completed Tasks"
          value={stats.completedTasks}
          icon="✅"
          color="emerald"
          theme={theme}
          onClick={() => setActiveSection("completed-tasks")}
          clickable={true}
        />
        <StatCard
          title="Total Projects"
          value={stats.totalProjects}
          icon="📁"
          color="blue"
          theme={theme}
          clickable={false}
        />
      </div>
     
      {/* Quick Actions */}
      <div className={`${theme.card} rounded-xl p-6 shadow-sm`}>
        <h3 className={`text-lg font-semibold ${theme.text.primary} mb-4`}>Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <ActionButton
            icon={premiumIcons.leave}
            label="Leave"
            onClick={() => setActiveSection("leave")}
            theme={theme}
          />
          <ActionButton
            icon={premiumIcons.tasks}
            label="Tasks"
            onClick={() => setActiveSection("tasks")}
            theme={theme}
          />
          <ActionButton
            icon={premiumIcons.attendance}
            label="Attendance"
            onClick={() => setActiveSection("attendance")}
            theme={theme}
          />
          <ActionButton
            icon={premiumIcons.holidays}
            label="Holidays"
            onClick={() => setActiveSection("holidays")}
            theme={theme}
          />
        </div>
      </div>
     
      {/* Recent Activity */}
      <div className={`${theme.card} rounded-xl p-6 shadow-sm`}>
        <h3 className={`text-lg font-semibold ${theme.text.primary} mb-4`}>Today's Activity</h3>
        <div className="space-y-3">
          {recentActivity.length === 0 ? (
            <p className={`text-center py-4 ${theme.text.secondary}`}>No activity today</p>
          ) : (
            recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-2">
                <span className="text-lg">{activity.icon}</span>
                <div className="flex-1">
                  <p className={`font-medium ${theme.text.primary} text-sm`}>{activity.title}</p>
                  <p className={`text-xs ${theme.text.secondary}`}>{activity.description}</p>
                  <p className={`text-xs text-gray-500`}>{activity.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// StatCard Component
function StatCard({ title, value, icon, color, theme, onClick, clickable = false }) {
  const colorClasses = {
    green: "text-green-600 border-l-4 border-green-500",
    amber: "text-amber-600 border-l-4 border-amber-500",
    blue: "text-blue-600 border-l-4 border-blue-500",
    emerald: "text-emerald-600 border-l-4 border-emerald-500",
    gray: "text-gray-800 border-l-4 border-gray-300"
  };
 
  const leftBorderClass = clickable ? colorClasses[color] || '' : '';
 
  return (
    <div
      onClick={onClick}
      className={`${theme.card} rounded-xl p-4 shadow-sm border border-gray-100 transition-all duration-200 ${leftBorderClass} ${
        clickable ? 'cursor-pointer hover:shadow-md hover:scale-105 active:scale-100' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium ${theme.text.secondary}`}>{title}</p>
          <p className={`text-2xl font-semibold ${theme.text.primary}`}>{value}</p>
        </div>
        <span className={`text-2xl ${colorClasses[color]?.split(' ')[0] || 'text-gray-800'}`}>{icon}</span>
      </div>
    </div>
  );
}

// ActionButton Component
function ActionButton({ icon, label, onClick, theme }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 ${theme.stats} hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
    >
      <span className="text-2xl mb-2">{icon}</span>
      <span className={`text-sm font-medium ${theme.text.primary}`}>{label}</span>
    </button>
  );
}