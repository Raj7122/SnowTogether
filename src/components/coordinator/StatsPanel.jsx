import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

export default function StatsPanel() {
  const { state } = useApp();

  const stats = useMemo(() => {
    const total = state.requests.length;
    const pending = state.requests.filter((r) => r.status === 'pending').length;
    const matched = state.requests.filter((r) => r.status === 'matched').length;
    const completed = state.requests.filter((r) => r.status === 'completed').length;
    const critical = state.requests.filter((r) => r.urgency === 'Critical').length;

    const avgSnowfall =
      state.requests.length > 0
        ? state.requests.reduce((sum, r) => {
            const val = parseFloat(r.weatherContext?.snowfall) || 0;
            return sum + val;
          }, 0) / state.requests.length
        : 0;

    const availableVolunteers = state.volunteers.filter(
      (v) => v.status === 'available'
    ).length;

    return {
      total,
      pending,
      matched,
      completed,
      critical,
      avgSnowfall,
      availableVolunteers,
      totalVolunteers: state.volunteers.length,
    };
  }, [state.requests, state.volunteers]);

  const cards = [
    { label: 'Total Requests', value: stats.total, color: 'text-blue-400' },
    { label: 'Pending', value: stats.pending, color: 'text-amber-400' },
    { label: 'Matched', value: stats.matched, color: 'text-purple-400' },
    { label: 'Completed', value: stats.completed, color: 'text-green-400' },
    { label: 'Critical', value: stats.critical, color: 'text-red-400' },
    {
      label: 'Avg Snowfall',
      value: `${stats.avgSnowfall.toFixed(1)}"`,
      color: 'text-cyan-400',
    },
    {
      label: 'Volunteers',
      value: `${stats.availableVolunteers}/${stats.totalVolunteers}`,
      color: 'text-emerald-400',
      sub: 'available',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-slate-800 rounded-xl p-4 border border-slate-700"
        >
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">
            {card.label}
          </p>
          <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
          {card.sub && (
            <p className="text-xs text-slate-500">{card.sub}</p>
          )}
        </div>
      ))}
    </div>
  );
}
