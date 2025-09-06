import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import NotificationCenter from "./NotificationCenter";
import {
  Search,
  HelpCircle,
  Bell,
  ChevronDown,
  Menu,
  Clock,
  ChevronLeft,
  ChevronRight,
  Home,
} from "lucide-react";

const Header = ({ user, onSearch, searchQuery = "", isSearching = false }) => {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const { logout } = useAuth();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(localSearchQuery);
  };

  const handleInputChange = (e) => {
    setLocalSearchQuery(e.target.value);
  };

  // Update local search query when prop changes
  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  const getUserInitials = (name) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          {/* Hamburger Menu */}
          <button className="p-2 text-gray-300 hover:text-white transition-colors">
            <Menu className="w-5 h-5" />
          </button>

          {/* Navigation Arrows and Clock */}
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-300 hover:text-white transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-300 hover:text-white transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-300 hover:text-white transition-colors">
              <Clock className="w-4 h-4" />
            </button>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={localSearchQuery}
                onChange={handleInputChange}
                placeholder="Search projects, tasks..."
                className="pl-10 pr-16 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-white placeholder-gray-400 w-64"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400">
                ctrl K
              </div>
            </div>
          </form>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Home */}
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="p-2 text-gray-300 hover:text-white transition-colors"
            title="Home"
          >
            <Home className="w-5 h-5" />
          </button>

          {/* Help */}
          <button className="p-2 text-gray-300 hover:text-white transition-colors">
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <NotificationCenter />

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-2 hover:bg-gray-700 rounded-md transition-colors"
            >
              <div className="avatar bg-primary-600">
                {getUserInitials(user?.name || "User")}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-300" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="avatar bg-primary-600">
                      {getUserInitials(user?.name || "User")}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {user?.name}
                      </div>
                      <div className="text-sm text-gray-500">{user?.email}</div>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1">
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Profile
                  </button>
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Settings
                  </button>
                  <button className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Workspace settings
                  </button>
                </div>

                <div className="border-t border-gray-100 py-1">
                  <button
                    onClick={logout}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
