import { useApp } from '../../context/AppContext';
import { formatTime } from '../../utils/formatters';

export default function RequestTable() {
  const { state } = useApp();

  const statusColors = {
    pending: 'text-amber-400 bg-amber-900/30',
    matched: 'text-purple-400 bg-purple-900/30',
    completed: 'text-green-400 bg-green-900/30',
  };

  const urgencyColors = {
    Critical: 'text-red-400',
    Standard: 'text-slate-300',
  };

  if (state.requests.length === 0) {
    return (
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-8 text-center">
        <p className="text-slate-400">No requests yet. Requests will appear here as residents signal for help.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700">
        <h3 className="text-base font-semibold text-white">All Requests</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400 text-left">
              <th className="px-4 py-3 font-medium">Resident</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Urgency</th>
              <th className="px-4 py-3 font-medium">Snow</th>
              <th className="px-4 py-3 font-medium">Temp</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {state.requests.map((r) => (
              <tr
                key={r.id}
                className={`border-b border-slate-700/50 hover:bg-slate-700/30 ${
                  r.urgency === 'Critical' ? 'bg-red-950/20' : ''
                }`}
              >
                <td className="px-4 py-3 text-white font-medium">
                  {r.residentName}
                </td>
                <td className="px-4 py-3 text-slate-300">
                  {r.location.address}
                </td>
                <td className={`px-4 py-3 font-semibold ${urgencyColors[r.urgency]}`}>
                  {r.urgency}
                </td>
                <td className="px-4 py-3 text-slate-300">
                  {r.weatherContext?.snowfall || 'N/A'}
                </td>
                <td className="px-4 py-3 text-slate-300">
                  {r.weatherContext?.temp || 'N/A'}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                      statusColors[r.status]
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400">
                  {formatTime(r.timestamp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
