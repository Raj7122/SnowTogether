import { useApp } from '../../context/AppContext';
import SignalButton from './SignalButton';
import ChatInterface from './ChatInterface';

export default function ResidentContainer() {
  const { state } = useApp();

  // Find the latest request for status display
  const latestRequest = state.requests
    .filter((r) => r.residentName === 'Resident')
    .sort((a, b) => b.timestamp - a.timestamp)[0];

  return (
    <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full p-4 gap-4">
      {/* Signal Section */}
      <div>
        <SignalButton />
        {latestRequest && (
          <div className="mt-3 p-4 rounded-xl bg-slate-800 border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Your request status</p>
                <p className="text-lg font-semibold text-white capitalize">
                  {latestRequest.status}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    latestRequest.urgency === 'Critical'
                      ? 'bg-red-900/50 text-red-300 border border-red-700'
                      : 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
                  }`}
                >
                  {latestRequest.urgency}
                </span>
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-sm text-slate-400">
              <span>Snow: {latestRequest.weatherContext.snowfall}</span>
              <span>Temp: {latestRequest.weatherContext.temp}</span>
            </div>
          </div>
        )}
      </div>

      {/* Chat Section */}
      <ChatInterface />
    </div>
  );
}
