// components/JobTrackerBoard.tsx
const columns = [
  { title: 'Wish List', color: 'bg-cyan-400' },
  { title: 'Applied', color: 'bg-purple-500' },
  { title: 'Interviewing', color: 'bg-green-500' },
  { title: 'Offer', color: 'bg-amber-400' },
  { title: 'Rejected', color: 'bg-red-500' },
];

export default function JobTrackerBoard() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span className="text-pink-500">🏠</span> Job Hunt
        </h1>
        <span className="text-xs text-gray-400">Dashboard</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {columns.map((col) => (
          <div key={col.title} className="flex flex-col gap-3">
            {/* Column Header */}
            <div className={`${col.color} text-white p-3 rounded-t-md text-sm font-semibold flex justify-between items-center`}>
              {col.title}
              <span className="opacity-70">⋮</span>
            </div>
            
            {/* Add Job Placeholder */}
            <div className="border-2 border-dashed border-gray-200 rounded-md p-4 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 transition-colors">
              <span className="text-gray-400 text-xs font-bold">+ ADD JOB</span>
            </div>
            
            {/* Empty Column Area */}
            <div className="h-64 rounded-b-md bg-transparent"></div>
          </div>
        ))}
      </div>
    </div>
  );
}