import React from 'react';
import { useLocation } from 'react-router-dom';

function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-[200px] bg-white border-r border-gray-200 min-h-[calc(100vh-60px)] py-5">
      <nav className="flex flex-col">
        <a
          href="/"
          className={`flex items-center gap-3 px-5 py-3 transition-all no-underline ${
            location.pathname === '/' ? 'bg-indigo-500 text-white' : 'text-gray-500 hover:bg-indigo-500 hover:text-white'
          }`}
        >
          <span className="text-base">🏠</span>
          Home
        </a>
        <a
          href="/profile"
          className={`flex items-center gap-3 px-5 py-3 transition-all no-underline ${
            location.pathname === '/profile' ? 'bg-indigo-500 text-white' : 'text-gray-500 hover:bg-indigo-500 hover:text-white'
          }`}
        >
          <span className="text-base">👤</span>
          Profile
        </a>
        <a
          href="/journey-log"
          className={`flex items-center gap-3 px-5 py-3 transition-all no-underline ${
            location.pathname === '/journey-log' ? 'bg-indigo-500 text-white' : 'text-gray-500 hover:bg-indigo-500 hover:text-white'
          }`}
        >
          <span className="text-base">📝</span>
          Journey Log
        </a>
      </nav>
    </aside>
  );
}

export default Sidebar;
