import React, { useState, useEffect } from 'react';
import { Upload, X } from 'lucide-react';

function EditProfileModal({ isOpen, onClose, user, onSave }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    bio: '',
  });

  // State for the selected file and its preview
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        bio: user.bio || '',
      });
      // Set the initial image preview from the existing user data
      setImagePreview(user.profileImageUrl || '');
      setProfileImageFile(null); // Reset file on open
    }
  }, [user, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Basic validation for image type and size (e.g., 5MB)
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, profileImage: 'Please select a valid image file.' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, profileImage: 'File size must be less than 5MB.' }));
        return;
      }
      
      setProfileImageFile(file);
      // Create a temporary URL for the preview
      setImagePreview(URL.createObjectURL(file));
      setErrors(prev => ({ ...prev, profileImage: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Pass both text data and the new file to the onSave handler
      await onSave(formData, profileImageFile);
      setErrors({});
      onClose();
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to update profile. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Edit Profile</h2>
          <button className="text-gray-500 hover:text-gray-800" onClick={onClose} type="button"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">
            {/* --- Profile Image Input --- */}
            <div>
                <label className="block mb-2 font-medium text-gray-700 text-sm">Profile Picture</label>
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gray-100 overflow-hidden">
                        <img 
                            src={imagePreview || '/placeholder.svg'} 
                            alt="Profile Preview"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <input 
                        type="file"
                        id="profileImageInput"
                        className="hidden"
                        accept="image/png, image/jpeg, image/gif"
                        onChange={handleFileChange}
                    />
                    <label htmlFor="profileImageInput" className="cursor-pointer px-4 py-2 text-sm font-medium border border-gray-300 rounded-md bg-white hover:bg-gray-50 text-gray-700">
                        <Upload size={16} className="inline mr-2" />
                        Change Photo
                    </label>
                </div>
                {errors.profileImage && <span className="text-red-500 text-xs mt-1 block">{errors.profileImage}</span>}
            </div>
            
            <div>
              <label htmlFor="username" className="block mb-1 font-medium text-gray-700 text-sm">Username *</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className={`w-full p-2.5 border rounded-md text-sm ${errors.username ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-200`}
                placeholder="Enter your username"
                required
              />
              {errors.username && <span className="text-red-500 text-xs mt-1 block">{errors.username}</span>}
            </div>

            <div>
              <label htmlFor="email" className="block mb-1 font-medium text-gray-700 text-sm">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full p-2.5 border rounded-md text-sm ${errors.email ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-200`}
                placeholder="Enter your email"
                required
              />
              {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email}</span>}
            </div>
            
            <div>
              <label htmlFor="bio" className="block mb-1 font-medium text-gray-700 text-sm">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                className={`w-full p-2.5 border rounded-md text-sm resize-y min-h-[80px] ${errors.bio ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-200`}
                rows={4}
                maxLength={1000}
                placeholder="Tell us about yourself..."
              />
              <div className="text-right text-xs text-gray-500 mt-1">{formData.bio?.length || 0}/1000</div>
              {errors.bio && <span className="text-red-500 text-xs mt-1 block">{errors.bio}</span>}
            </div>

            {errors.submit && (
              <div className="bg-red-50 text-red-600 border border-red-200 text-sm p-3 rounded-md">
                {errors.submit}
              </div>
            )}
          </div>
        
          <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md bg-white hover:bg-gray-100 text-gray-700">
              Cancel
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed">
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModal;