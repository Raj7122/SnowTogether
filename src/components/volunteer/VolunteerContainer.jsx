import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import TaskList from './TaskList';
import NavigationMap from './NavigationMap';

export default function VolunteerContainer() {
  const { state, dispatch } = useApp();
  const [selectedVolunteerIdx, setSelectedVolunteerIdx] = useState(0);

  const volunteer = state.volunteers[selectedVolunteerIdx];
  const activeTask = state.activeTask;

  // If there's an active task for this volunteer, show the map
  const activeRequest = activeTask
    ? state.requests.find((r) => r.id === activeTask.requestId)
    : null;

  const handleAccept = (requestId) => {
    dispatch({
      type: 'ACCEPT_TASK',
      payload: { requestId, volunteerId: volunteer.id },
    });
  };

  const handleComplete = () => {
    if (activeTask) {
      dispatch({
        type: 'COMPLETE_TASK',
        payload: {
          requestId: activeTask.requestId,
          volunteerId: activeTask.volunteerId,
        },
      });
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Volunteer selector */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <label className="text-sm text-slate-400 flex-shrink-0">Acting as:</label>
          <select
            value={selectedVolunteerIdx}
            onChange={(e) => setSelectedVolunteerIdx(Number(e.target.value))}
            className="bg-slate-700 text-white rounded-lg px-3 py-1.5 text-sm border border-slate-600 focus:outline-none focus:border-blue-500"
          >
            {state.volunteers.map((v, i) => (
              <option key={v.id} value={i}>
                {v.name} — {v.status === 'busy' ? 'On Task' : 'Available'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main content */}
      {activeTask && activeRequest ? (
        <NavigationMap
          origin={volunteer.currentLocation}
          destination={activeRequest.location}
          onComplete={handleComplete}
        />
      ) : (
        <div className="flex-1 overflow-y-auto p-4 max-w-4xl mx-auto w-full">
          <TaskList volunteer={volunteer} onAccept={handleAccept} />
        </div>
      )}
    </div>
  );
}
