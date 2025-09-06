import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import api from '../utils/axiosConfig';
import toast from 'react-hot-toast';

const Communication = ({ projectId, project }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
      const [isTeamMember, setIsTeamMember] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const typingTimeoutsRef = useRef({});

  useEffect(() => {
    checkTeamMembership();
    fetchMessages();
    
    if (socket && isTeamMember) {
      console.log('Joining project chat:', projectId, 'User:', user._id);
      
      // Join project chat room with authentication
      socket.emit('join-project-chat', { 
        projectId, 
        userId: user._id,
        token: localStorage.getItem('token')
      });
      
      // Listen for new messages
      socket.on('new-message', (message) => {
        console.log('Received new message:', message);
        setMessages(prev => {
          // Check if message already exists to prevent duplicates
          const exists = prev.some(msg => msg._id === message._id);
          if (exists) {
            console.log('Message already exists, skipping');
            return prev;
          }
          console.log('Adding new message to state');
          return [...prev, message];
        });
        scrollToBottom();
      });

      // Listen for typing indicators
      socket.on('user-typing', (data) => {
        console.log('Received typing indicator:', data);
        if (data.userId !== user._id) {
          console.log('Adding typing user:', data.userName);
          setTypingUsers(prev => {
            const filtered = prev.filter(u => u.userId !== data.userId);
            return [...filtered, { userId: data.userId, userName: data.userName }];
          });
          
          // Clear existing timeout for this user
          if (typingTimeoutsRef.current[data.userId]) {
            clearTimeout(typingTimeoutsRef.current[data.userId]);
          }
          
          // Set new timeout to remove typing indicator after 3 seconds
          typingTimeoutsRef.current[data.userId] = setTimeout(() => {
            setTypingUsers(prev => prev.filter(u => u.userId !== data.userId));
            delete typingTimeoutsRef.current[data.userId];
          }, 3000);
        }
      });

      // Listen for user stopped typing
      socket.on('user-stopped-typing', (data) => {
        if (data.userId !== user._id) {
          setTypingUsers(prev => prev.filter(u => u.userId !== data.userId));
          
          // Clear timeout for this user
          if (typingTimeoutsRef.current[data.userId]) {
            clearTimeout(typingTimeoutsRef.current[data.userId]);
            delete typingTimeoutsRef.current[data.userId];
          }
        }
      });

      // Listen for user joined chat
      socket.on('user-joined-chat', (data) => {
        if (data.userId !== user._id) {
          toast.success(`${data.userName} joined the chat`, { duration: 2000 });
        }
      });

      // Listen for user left chat
      socket.on('user-left-chat', (data) => {
        if (data.userId !== user._id) {
          toast.info(`${data.userName} left the chat`, { duration: 2000 });
        }
      });

      // Listen for socket errors
      socket.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error(error.message || 'Connection error');
      });

      return () => {
        socket.emit('leave-project-chat', { projectId, userId: user._id });
        socket.off('new-message');
        socket.off('user-typing');
        socket.off('user-stopped-typing');
        socket.off('user-joined-chat');
        socket.off('user-left-chat');
        socket.off('error');
        
        // Clear all typing timeouts
        Object.values(typingTimeoutsRef.current).forEach(timeout => clearTimeout(timeout));
        typingTimeoutsRef.current = {};
      };
    }
  }, [socket, projectId, isTeamMember, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkTeamMembership = async () => {
    try {
      const response = await api.get(`/api/projects/${projectId}`);
      const project = response.data.data.project;
      
      // Check if current user is a team member
      // Handle both string and object ID comparisons
      const isOwner = project.owner._id === user._id || project.owner._id.toString() === user._id.toString();
      const isMember = project.members.some(member => 
        member.user._id === user._id || 
        member.user._id.toString() === user._id.toString()
      );
      
      const isTeamMember = isOwner || isMember;
      setIsTeamMember(isTeamMember);
      
      if (!isTeamMember) {
        toast.error('Only team members can access project communication');
      }
    } catch (error) {
      console.error('Error checking team membership:', error);
      console.error('Error details:', error.response?.data);
      setIsTeamMember(false);
      
      if (error.response?.status === 404) {
        toast.error('Project not found or access denied');
      } else {
        toast.error('Failed to verify team membership');
      }
    }
  };

  const fetchMessages = async () => {
    if (!isTeamMember) return;
    
    try {
      const response = await api.get(`/api/projects/${projectId}/messages`);
      setMessages(response.data.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      if (error.response?.status === 403) {
        toast.error('Access denied: Only team members can view messages');
      } else {
        toast.error('Failed to load messages');
      }
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !isTeamMember) return;

    const messageContent = newMessage.trim();
    setNewMessage(''); // Clear input immediately for better UX
    
    // Stop typing indicator
    if (socket) {
      socket.emit('stop-typing', { projectId, userId: user._id });
    }

    const messageData = {
      content: messageContent,
      projectId,
      senderId: user._id,
      senderName: user.name,
      senderAvatar: user.avatar
    };

    try {
      const response = await api.post(`/api/projects/${projectId}/messages`, messageData);
      const newMessage = response.data.data.message;
      
      // Add message to state (socket will handle real-time updates for other users)
      setMessages(prev => {
        // Check if message already exists to prevent duplicates
        const exists = prev.some(msg => msg._id === newMessage._id);
        if (exists) return prev;
        return [...prev, newMessage];
      });
      
      scrollToBottom();
    } catch (error) {
      console.error('Error sending message:', error);
      // Restore message content on error
      setNewMessage(messageContent);
      
      if (error.response?.status === 403) {
        toast.error('Access denied: Only team members can send messages');
      } else {
        toast.error('Failed to send message');
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleTyping = (e) => {
    const value = e.target.value;
    setNewMessage(value);
    
    if (socket && isTeamMember) {
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Only emit typing if there's content
      if (value.trim()) {
        console.log('Emitting typing indicator for project:', projectId);
        socket.emit('typing', { 
          projectId, 
          userId: user._id, 
          userName: user.name 
        });
        
        // Set timeout to stop typing indicator
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('stop-typing', { projectId, userId: user._id });
        }, 1000);
      } else {
        // If input is empty, stop typing immediately
        socket.emit('stop-typing', { projectId, userId: user._id });
      }
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 h-[600px] flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!isTeamMember) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 h-[600px] flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Restricted</h3>
          <p className="text-gray-500">Only team members can access project communication.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 h-[600px] flex flex-col">
      {/* Chat Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Project Chat</h3>
              <p className="text-sm text-gray-500">{project?.name} team communication</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">{messages.length} messages</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-gray-500">No messages yet</p>
              <p className="text-sm text-gray-400">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => {
            // Check if message is from current user - handle both possible field structures
            const isOwnMessage = message.sender?._id === user._id || 
                                message.senderId === user._id ||
                                message.sender === user._id;
            
            // Debug logging to help identify message structure
            console.log('Message debug:', {
              messageId: message._id,
              sender: message.sender,
              senderId: message.senderId,
              currentUserId: user._id,
              isOwnMessage: isOwnMessage
            });
            
            return (
              <div
                key={message._id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-xs lg:max-w-md ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar */}
                  <div className={`flex-shrink-0 ${isOwnMessage ? 'ml-3' : 'mr-3'}`}>
                    <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                      {message.senderAvatar ? (
                        <img
                          src={message.senderAvatar}
                          alt={message.senderName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-sm font-medium">
                          {message.senderName?.charAt(0)?.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Message Content */}
                  <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`px-4 py-2 rounded-lg ${
                        isOwnMessage
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                    <div className="mt-1 flex items-center space-x-2">
                      <span className="text-xs text-gray-500">{message.senderName}</span>
                      <span className="text-xs text-gray-400">{formatTime(message.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicators */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-100">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
            <span className="text-sm text-gray-500">
              {typingUsers.map(u => u.userName).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
            </span>
          </div>
        </div>
      )}

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={newMessage}
              onChange={handleTyping}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows="1"
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="btn-primary flex items-center justify-center w-10 h-10 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Communication;
