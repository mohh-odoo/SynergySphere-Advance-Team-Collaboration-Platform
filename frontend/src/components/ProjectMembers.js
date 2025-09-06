import React, { useState } from 'react';
import { User, MoreHorizontal, Crown, Shield, Eye, Trash2, UserPlus } from 'lucide-react';
import UserSelectionModal from './UserSelectionModal';
import api from '../utils/axiosConfig';
import toast from 'react-hot-toast';

const ProjectMembers = ({ project, onProjectUpdate, currentUser }) => {
  const [showUserModal, setShowUserModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'owner':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'admin':
        return <Shield className="w-4 h-4 text-blue-500" />;
      case 'viewer':
        return <Eye className="w-4 h-4 text-gray-500" />;
      default:
        return <User className="w-4 h-4 text-gray-500" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'owner':
        return 'bg-yellow-100 text-yellow-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      case 'viewer':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-green-100 text-green-800';
    }
  };

  const canManageMembers = () => {
    if (!project || !currentUser) return false;
    
    // Owner can always manage members
    if (project.owner._id === currentUser._id) return true;
    
    // Check if current user is admin with manage members permission
    const member = project.members.find(m => m.user._id === currentUser._id);
    return member && member.permissions && member.permissions.canManageMembers;
  };

  const handleAddUsers = async (users, role) => {
    try {
      setLoading(true);
      
      // Add users one by one
      for (const user of users) {
        await api.post(`/api/projects/${project._id}/members`, {
          userId: user._id,
          role: role
        });
      }
      
      toast.success(`${users.length} user${users.length > 1 ? 's' : ''} added successfully!`);
      
      // Refresh project data
      const response = await api.get(`/api/projects/${project._id}`);
      onProjectUpdate(response.data.data.project);
      
    } catch (error) {
      console.error('Error adding users:', error);
      toast.error('Failed to add users');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member from the project?')) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/api/projects/${project._id}/members/${userId}`);
      
      toast.success('Member removed successfully!');
      
      // Refresh project data
      const response = await api.get(`/api/projects/${project._id}`);
      onProjectUpdate(response.data.data.project);
      
    } catch (error) {
      console.error('Error removing member:', error);
      toast.error('Failed to remove member');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentUserRole = () => {
    if (!project || !currentUser) return null;
    
    if (project.owner._id === currentUser._id) return 'owner';
    
    const member = project.members.find(m => m.user._id === currentUser._id);
    return member ? member.role : null;
  };

  if (!project) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
          {canManageMembers() && (
            <button
              onClick={() => setShowUserModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Add Members
            </button>
          )}
        </div>
      </div>

      {/* Members List */}
      <div className="p-4">
        <div className="space-y-3">
          {/* Project Owner */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="avatar bg-primary-600">
                {getUserInitials(project.owner.name)}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-gray-900">{project.owner.name}</h4>
                  {getRoleIcon('owner')}
                </div>
                <p className="text-xs text-gray-500">{project.owner.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor('owner')}`}>
                Owner
              </span>
            </div>
          </div>

          {/* Team Members */}
          {project.members && project.members.length > 0 ? (
            project.members.map((member) => (
              <div key={member.user._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="avatar bg-primary-600">
                    {getUserInitials(member.user.name)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900">{member.user.name}</h4>
                      {getRoleIcon(member.role)}
                    </div>
                    <p className="text-xs text-gray-500">{member.user.email}</p>
                    <p className="text-xs text-gray-400">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                    {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                  {canManageMembers() && member.user._id !== currentUser._id && (
                    <button
                      onClick={() => handleRemoveMember(member.user._id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                      title="Remove member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No team members yet</p>
              {canManageMembers() && (
                <p className="text-sm text-gray-400 mt-1">Add members to start collaborating</p>
              )}
            </div>
          )}
        </div>

        {/* Member Count */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            {project.members ? project.members.length + 1 : 1} member{(project.members ? project.members.length + 1 : 1) !== 1 ? 's' : ''} total
          </p>
        </div>
      </div>

      {/* User Selection Modal */}
      <UserSelectionModal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        onSelectUsers={handleAddUsers}
        projectId={project._id}
      />
    </div>
  );
};

export default ProjectMembers;
