import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API_BASE_URL } from '../api/config';

export default function Profile() {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  if (!user) {
    return (
      <div className={`min-h-screen pt-20 ${darkMode ? 'bg-dark' : 'bg-gray-100'} flex items-center justify-center`}>
        <p className={`${darkMode ? 'text-light' : 'text-gray-700'}`}>
          Please <Link to="/login" className="text-primary hover:underline">sign in</Link> to view your profile.
        </p>
      </div>
    );
  }

  const profilePictureUrl = user.profilePicture
    ? `${API_BASE_URL}/uploads/profiles/${user.profilePicture}`
    : null;

  return (
    <div className={`min-h-screen pt-20 ${darkMode ? 'bg-dark' : 'bg-gray-100'} transition-colors duration-300`}>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg overflow-hidden`}>
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-primary to-accent p-8 text-white text-center relative">
            <div className="mx-auto w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-white/20 flex items-center justify-center">
              {profilePictureUrl ? (
                <img
                  src={profilePictureUrl}
                  alt={user.name || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 text-white/80"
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
            <h1 className="text-2xl font-bold mt-4">{user.name || 'No name set'}</h1>
            <p className="text-white/80">{user.email}</p>
          </div>

          {/* Profile Content */}
          <div className="p-8">
            <div className="flex justify-end mb-6">
              <Link
                to="/profile/edit"
                className="bg-primary hover:bg-accent text-white py-2 px-6 rounded transition-colors"
              >
                Edit Profile
              </Link>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} uppercase tracking-wide`}>
                  Bio
                </h3>
                <p className={`mt-2 ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                  {user.bio || 'No bio yet. Click "Edit Profile" to add one.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} uppercase tracking-wide`}>
                    Email
                  </h3>
                  <p className={`mt-1 ${darkMode ? 'text-light' : 'text-gray-800'}`}>{user.email}</p>
                </div>

                <div>
                  <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} uppercase tracking-wide`}>
                    Member Since
                  </h3>
                  <p className={`mt-1 ${darkMode ? 'text-light' : 'text-gray-800'}`}>
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
