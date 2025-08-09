// src/components/UserSuggestions.jsx
import React from 'react';

function UserSuggestions({ users, onFollowUser }) {
  const trendingTopics = [
    { id: 1, tag: "#SoloTravel", posts: "2.5k posts" },
    { id: 2, tag: "#BudgetTravel", posts: "1.8k posts" },
    { id: 3, tag: "#Adventure", posts: "3.2k posts" },
    { id: 4, tag: "#Photography", posts: "4.1k posts" },
    { id: 5, tag: "#Foodie", posts: "2.9k posts" }
  ];

  const recentActivity = [
    { id: 1, user: "sarah_explorer", action: "posted new photos from", location: "Machu Picchu", timeAgo: "2h ago" },
    { id: 2, user: "wandering_chef", action: "shared a review of", location: "Tokyo Ramen House", timeAgo: "4h ago" },
    { id: 3, user: "digital_nomad_life", action: "checked in at", location: "Bali Co-working Space", timeAgo: "6h ago" }
  ];

  return (
    <aside className="fixed top-[70px] right-0 w-[320px] h-[calc(100vh-70px)] bg-white border-l border-gray-200 overflow-y-auto z-[100] p-5 space-y-6 hidden xl:block">
      {/* Suggested Users Section */}
      <div className="bg-gray-50 rounded-xl p-5 space-y-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-gray-800 font-semibold text-lg">Suggested for You</h3>
          <span className="text-indigo-500 text-sm font-medium cursor-pointer hover:underline">See All</span>
        </div>
        <div className="space-y-4">
          {users.slice(0, 4).map(user => (
            <div key={user.id} className="bg-white rounded-lg p-4 border border-gray-200 hover:border-gray-300 shadow-sm transition-all">
              <div className="mb-3">
                <img
                  src={user.profileImageUrl}
                  alt={user.username}
                  className="w-[50px] h-[50px] rounded-full object-cover border-2 border-gray-200"
                />
              </div>
              <h4 className="text-sm font-semibold text-gray-800 mb-1">{user.username}</h4>
              <p className="text-xs text-gray-500 leading-snug mb-2">{user.bio}</p>
              <div className="flex flex-col gap-1 mb-3">
                <span className="text-xs text-gray-400">📍 {user.location}</span>
                <span className="text-xs font-medium text-gray-500">{user.followersCount.toLocaleString()} followers</span>
              </div>
              <button
                className={`w-full py-2 px-4 rounded-md text-sm font-medium border transition-all ${
                  user.isFollowing
                    ? 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                    : 'bg-indigo-500 text-white border-indigo-500 hover:bg-indigo-600 hover:border-indigo-600'
                }`}
                onClick={() => onFollowUser(user.id)}
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Topics */}
      <div className="bg-yellow-100 rounded-xl p-5 space-y-4">
        <h3 className="text-gray-800 font-semibold text-lg mb-2">Trending Topics</h3>
        <div className="space-y-3">
          {trendingTopics.map(topic => (
            <div
              key={topic.id}
              className="flex justify-between items-center bg-white px-3 py-2 rounded-md border border-yellow-300 hover:border-yellow-400 cursor-pointer transition-all"
            >
              <span className="text-sm font-semibold text-yellow-900">{topic.tag}</span>
              <span className="text-xs text-yellow-700">{topic.posts}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-emerald-50 rounded-xl p-5 space-y-4">
        <h3 className="text-gray-800 font-semibold text-lg mb-2">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.map(activity => (
            <div key={activity.id} className="bg-white p-3 rounded-md border border-emerald-200">
              <div className="mb-1 text-sm leading-tight">
                <span className="font-semibold text-emerald-800">@{activity.user}</span>
                <span className="text-gray-700"> {activity.action} </span>
                <span className="font-medium text-emerald-600">{activity.location}</span>
              </div>
              <span className="text-xs text-gray-500">{activity.timeAgo}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default UserSuggestions;
