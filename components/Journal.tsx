import React from 'react';
import { JournalEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

interface JournalProps {
  entries: JournalEntry[];
  onLoadEntry: (entry: JournalEntry) => void;
}

const Journal: React.FC<JournalProps> = ({ entries, onLoadEntry }) => {
  const chartData = entries.map(e => ({
    date: new Date(e.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    intensity: e.moodData.intensity,
    category: e.moodData.category
  })).slice(-10); // Last 10 entries

  return (
    <div className="w-full h-full overflow-y-auto p-8 bg-gray-900/90 text-white">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-4xl font-serif mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">Mood Map & Journal</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Chart Section */}
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 h-[400px]">
                <h3 className="text-xl font-medium mb-4 flex items-center gap-2">
                    <ActivityIcon className="w-5 h-5 text-pink-400" /> Emotional Intensity Trend
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                        <XAxis dataKey="date" stroke="#ffffff60" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#ffffff60" fontSize={12} tickLine={false} axisLine={false} domain={[0, 10]} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Line 
                            type="monotone" 
                            dataKey="intensity" 
                            stroke="#c084fc" 
                            strokeWidth={3} 
                            dot={{ fill: '#c084fc', strokeWidth: 2 }}
                            activeDot={{ r: 8 }} 
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Statistics */}
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                <h3 className="text-xl font-medium mb-6">Insights</h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                        <span className="text-white/60">Total Entries</span>
                        <span className="text-2xl font-bold">{entries.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                        <span className="text-white/60">Most Frequent Mood</span>
                        <span className="text-2xl font-bold text-indigo-400">
                             {entries.length > 0 
                                ? entries.sort((a,b) => 
                                    entries.filter(v => v.moodData.category === a.moodData.category).length 
                                    - entries.filter(v => v.moodData.category === b.moodData.category).length
                                  ).pop()?.moodData.category
                                : 'N/A'
                             }
                        </span>
                    </div>
                </div>
            </div>
        </div>

        {/* Entries List */}
        <h3 className="text-2xl font-serif mb-6">Recent Moodscapes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {entries.slice().reverse().map((entry) => (
                <div key={entry.id} className="group relative bg-white/5 rounded-2xl overflow-hidden border border-white/10 hover:border-white/30 transition-all duration-300">
                    <div 
                        className="h-48 bg-cover bg-center opacity-70 group-hover:opacity-100 transition-opacity"
                        style={{ backgroundImage: entry.imageUrl ? `url(${entry.imageUrl})` : 'none', backgroundColor: entry.moodData.colorPalette.primary }}
                    />
                    <div className="p-5">
                        <div className="flex justify-between items-center mb-2">
                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-white/90">
                                {entry.moodData.category}
                            </span>
                            <span className="text-xs text-white/50 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(entry.timestamp).toLocaleDateString()}
                            </span>
                        </div>
                        <p className="text-white/80 line-clamp-2 mb-4 text-sm min-h-[40px]">
                            {entry.userInput}
                        </p>
                        <button 
                            onClick={() => onLoadEntry(entry)}
                            className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm transition-colors"
                        >
                            Revisit Moodscape <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const ActivityIcon: React.FC<{className?: string}> = ({className}) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

export default Journal;