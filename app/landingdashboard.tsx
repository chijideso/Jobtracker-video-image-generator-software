"use client";

import { useState } from 'react';
import JobTrackerBoard from './JobTrackeraState';

export default function JobHuntDashboard() {
  // State to track which tab is active
  const [activeTab, setActiveTab] = useState('Organize');

  const tabs = [
    { name: 'Organize Applications', id: 'Organize' },
    { name: 'Get Hired', id: 'Hired' },
    { name: 'Manage Boards', id: 'Manage' },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-8 w-800">
      {/* Top Navigation Buttons */}
      <div className="flex justify-center space-x-4 mb-12">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-green-500text-white shadow-md'
                : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {/* Conditional Rendering of Content */}
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {activeTab === 'Organize' && <JobTrackerBoard />}
        
        {activeTab === 'Hired' && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold">Career Coaching & Resources</h2>
            <p className="text-gray-500">Get ready to ace your interviews.</p>
          </div>
        )}

        {activeTab === 'Manage' && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold">Your Boards</h2>
            <p className="text-gray-500">Create and edit your custom tracking boards.</p>
          </div>
        )}
      </div>
    </main>
  );
}