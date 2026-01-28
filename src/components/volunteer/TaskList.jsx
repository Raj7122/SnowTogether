import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { haversine } from '../../services/haversine';
import TaskCard from './TaskCard';

export default function TaskList({ volunteer, onAccept }) {
  const { state } = useApp();

  const pendingRequests = useMemo(() => {
    const pending = state.requests.filter((r) => r.status === 'pending');
    return pending
      .map((r) => ({
        ...r,
        distance: haversine(
          volunteer.currentLocation.lat,
          volunteer.currentLocation.lng,
          r.location.lat,
          r.location.lng
        ),
      }))
      .sort((a, b) => a.distance - b.distance);
  }, [state.requests, volunteer]);

  if (pendingRequests.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">❄️</div>
        <h3 className="text-xl font-semibold text-white mb-2">No pending requests</h3>
        <p className="text-slate-400">All clear! Check back when snow falls.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-white mb-4">
        Pending Requests ({pendingRequests.length})
      </h2>
      {pendingRequests.map((r) => (
        <TaskCard
          key={r.id}
          request={r}
          distance={r.distance}
          onAccept={onAccept}
        />
      ))}
    </div>
  );
}
