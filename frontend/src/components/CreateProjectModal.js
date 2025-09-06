import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X, Palette, User, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/axiosConfig';
import toast from 'react-hot-toast';

const CreateProjectModal = ({ onClose, onSubmit }) => {
  const [selectedColor, setSelectedColor] = useState('#8B5CF6');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user: currentUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // First, let's debug what's in the database
      try {
        const debugResponse = await api.get('/api/users/debug');
        console.log('Debug response:', debugResponse.data);
      } catch (debugError) {
        console.error('Debug API error:', debugError);
      }
      
      const response = await api.get('/api/users');
      console.log('Users response:', response.data); // Debug log
      
      if (response.data.success && response.data.data.users) {
        // Filter out the current user since they'll be the owner
        const filteredUsers = response.data.data.users.filter(
          user => user._id !== currentUser._id
        );
        setUsers(filteredUsers);
        console.log('Filtered users:', filteredUsers); // Debug log
      } else {
        console.error('Invalid response format:', response.data);
        toast.error('Failed to load users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const colors = [
    '#8B5CF6', // Purple
    '#EF4444', // Red
    '#F59E0B', // Amber
    '#10B981', // Emerald
    '#3B82F6', // Blue
    '#F97316', // Orange
    '#EC4899', // Pink
    '#6B7280', // Gray
  ];

  const handleUserSelect = (user) => {
    setSelectedUsers(prev => {
      const isSelected = prev.find(u => u._id === user._id);
      if (isSelected) {
        return prev.filter(u => u._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      color: selectedColor,
      initialMembers: selectedUsers.map(user => ({
        userId: user._id,
        role: 'member'
      }))
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Create Project</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-4">
          {/* Project Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Project Name
            </label>
            <input
              {...register('name', {
                required: 'Project name is required',
                minLength: {
                  value: 1,
                  message: 'Project name must be at least 1 character',
                },
                maxLength: {
                  value: 100,
                  message: 'Project name cannot exceed 100 characters',
                },
              })}
              type="text"
              className="input-field"
              placeholder="Enter project name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description (Optional)
            </label>
            <textarea
              {...register('description', {
                maxLength: {
                  value: 500,
                  message: 'Description cannot exceed 500 characters',
                },
              })}
              rows={3}
              className="input-field resize-none"
              placeholder="Enter project description"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Color Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Color
            </label>
            <div className="flex items-center space-x-2">
              <div
                className="w-8 h-8 rounded-md border-2 border-gray-300 cursor-pointer"
                style={{ backgroundColor: selectedColor }}
              />
              <Palette className="w-4 h-4 text-gray-400" />
            </div>
            <div className="grid grid-cols-8 gap-2 mt-3">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-md border-2 transition-all ${
                    selectedColor === color
                      ? 'border-gray-900 scale-110'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Visibility */}
          <div>
            <label htmlFor="visibility" className="block text-sm font-medium text-gray-700 mb-1">
              Visibility
            </label>
            <select
              {...register('visibility')}
              className="input-field"
            >
              <option value="private">Private</option>
              <option value="team">Team</option>
              <option value="public">Public</option>
            </select>
          </div>

          {/* Team Members */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Team Members (Optional)
            </label>
            <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  <div className="loading-spinner mx-auto mb-2"></div>
                  <p className="text-sm">Loading users...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <User className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No other users available</p>
                  <p className="text-xs text-gray-400 mt-1">You'll be the project owner</p>
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {users.map((user) => {
                    const isSelected = selectedUsers.find(u => u._id === user._id);
                    return (
                      <div
                        key={user._id}
                        onClick={() => handleUserSelect(user)}
                        className={`flex items-center p-2 rounded cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-primary-50 border border-primary-200'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div className="avatar avatar-sm bg-primary-600 mr-3">
                          {getUserInitials(user.name)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary-600" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {selectedUsers.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {selectedUsers.length} member{selectedUsers.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
