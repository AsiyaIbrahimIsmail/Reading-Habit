import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services';
import Loading from '../components/Loading';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { success, error: showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    readingGoal: 0
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        readingGoal: user.readingGoal || 0
      });
      setLoading(false);
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await userService.updateProfile(profileData);
      updateUser(res.data.data.user);
      success('Profile updated successfully');
    } catch (error) {
      showError('Failed to update profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!passwordData.currentPassword) newErrors.currentPassword = 'Current password is required';
    if (!passwordData.newPassword) newErrors.newPassword = 'New password is required';
    else if (passwordData.newPassword.length < 6) newErrors.newPassword = 'Password must be at least 6 characters';
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await userService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      showError(error.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="header">
        <h1>👤 My Profile</h1>
      </div>

      <div className="profile-header">
        <div className="profile-avatar">
          {user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="profile-info">
          <h2>{user?.fullName || user?.username}</h2>
          <p>{user?.email}</p>
          <div className="profile-meta">
            <span>📅 Member since {new Date(user?.createdAt || user?.created_at).toLocaleDateString()}</span>
            <span>📚 Reading Goal: {user?.readingGoal || 0} books/year</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="tabs">
          <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>Profile Info</button>
          <button className={`tab ${activeTab === 'password' ? 'active' : ''}`} onClick={() => setActiveTab('password')}>Change Password</button>
        </div>

        {activeTab === 'profile' && (
          <form onSubmit={handleProfileUpdate}>
            <div className="input-group">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" className="form-control" value={profileData.firstName} onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" className="form-control" value={profileData.lastName} onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea className="form-control" value={profileData.bio} onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })} placeholder="Tell us about yourself..." rows="4" maxLength="500" />
            </div>
            <div className="form-group">
              <label>Reading Goal (books per year)</label>
              <input type="number" className="form-control" value={profileData.readingGoal} onChange={(e) => setProfileData({ ...profileData, readingGoal: parseInt(e.target.value) || 0 })} min="0" />
            </div>
            <button type="submit" className="btn btn-primary">Update Profile</button>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label>Current Password *</label>
              <input type="password" className={`form-control ${errors.currentPassword ? 'error' : ''}`} value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} />
              {errors.currentPassword && <span className="error-message">{errors.currentPassword}</span>}
            </div>
            <div className="form-group">
              <label>New Password *</label>
              <input type="password" className={`form-control ${errors.newPassword ? 'error' : ''}`} value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} />
              {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
            </div>
            <div className="form-group">
              <label>Confirm New Password *</label>
              <input type="password" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>
            <button type="submit" className="btn btn-primary">Change Password</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;