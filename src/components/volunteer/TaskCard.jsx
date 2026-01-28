import { formatDistance, formatTime } from '../../utils/formatters';

export default function TaskCard({ request, distance, onAccept }) {
  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 hover:border-slate-500 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{request.residentName}</h3>
          <p className="text-sm text-slate-400">{request.location.address}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
            request.urgency === 'Critical'
              ? 'bg-red-900/60 text-red-300 border border-red-700'
              : 'bg-amber-900/60 text-amber-300 border border-amber-700'
          }`}
        >
          {request.urgency}
        </span>
      </div>

      <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {formatDistance(distance)}
        </span>
        <span>Snow: {request.weatherContext?.snowfall || 'N/A'}</span>
        <span>Temp: {request.weatherContext?.temp || 'N/A'}</span>
        <span>{formatTime(request.timestamp)}</span>
      </div>

      {request.notes && (
        <p className="text-sm text-slate-300 mb-3 italic">"{request.notes}"</p>
      )}

      <button
        onClick={() => onAccept(request.id)}
        className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-semibold transition-colors cursor-pointer"
      >
        Accept Task
      </button>
    </div>
  );
}
