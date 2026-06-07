import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API_BASE_URL } from '../api/config';

export default function ProfileEdit() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [picturePreview, setPicturePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { user, updateProfile, uploadProfilePicture } = useAuth();
  const { darkMode } = useTheme();

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email);
      setBio(user.bio || '');
      if (user.profilePicture) {
        setPicturePreview(`${API_BASE_URL}/uploads/profiles/${user.profilePicture}`);
      }
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file (JPEG, PNG, WebP)');
        return;
      }
      // Validate file size (2MB max)
      if (file.size > 2 * 1024 * 1024) {
        setError('Image must be less than 2MB');
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPicturePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateProfile({ name, email, bio });
      setSuccess('Profile updated successfully!');
      if (selectedFile) {
        await uploadProfilePicture(selectedFile);
        setSuccess('Profile and picture updated successfully!');
      }
      setTimeout(() => navigate('/profile'), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen pt-20 ${darkMode ? 'bg-dark' : 'bg-gray-100'} transition-colors duration-300`}>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-8`}>
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-light' : 'text-gray-800'}`}>
              Edit Profile
            </h2>
            <Link
              to="/profile"
              className={`text-primary hover:text-accent transition-colors`}
            >
              Cancel
            </Link>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 rounded-md p-3 mb-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500 text-green-500 rounded-md p-3 mb-4">
              {success}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-6">
            {/* Profile Picture Upload */}
            <div className="flex flex-col items-center space-y-4">
              <div className="w-32 h-32 rounded-full border-2 border-dashed border-gray-300 overflow-hidden bg-gray-100 flex items-center justify-center relative cursor-pointer hover:border-primary transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {picturePreview ? (
                  <img src={picturePreview} alt="Profile preview" className="w-full h-full object-cover" />
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-sm text-primary hover:text-accent transition-colors"
              >
                Upload Profile Picture
              </button>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                JPEG, PNG, or WebP. Max 2MB.
              </p>
            </div>

            <div>
              <label
                htmlFor="name"
                className={`block ${darkMode ? 'text-light' : 'text-gray-700'} mb-2`}
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full ${darkMode ? 'bg-gray-700 text-light' : 'bg-gray-100 text-gray-800'} rounded px-3 py-2 transition-colors duration-300`}
                required
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className={`block ${darkMode ? 'text-light' : 'text-gray-700'} mb-2`}
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full ${darkMode ? 'bg-gray-700 text-light' : 'bg-gray-100 text-gray-800'} rounded px-3 py-2 transition-colors duration-300`}
                required
              />
            </div>

            <div>
              <label
                htmlFor="bio"
                className={`block ${darkMode ? 'text-light' : 'text-gray-700'} mb-2`}
              >
                Bio
              </label>
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={4}
                className={`w-full ${darkMode ? 'bg-gray-700 text-light' : 'bg-gray-100 text-gray-800'} rounded px-3 py-2 transition-colors duration-300 resize-none`}
                placeholder="Tell us about yourself..."
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Link
                to="/profile"
                className={`px-6 py-2 rounded ${darkMode ? 'bg-gray-700 text-light' : 'bg-gray-200 text-gray-700'} hover:bg-gray-300 transition-colors`}
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-accent text-white py-2 px-6 rounded transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
