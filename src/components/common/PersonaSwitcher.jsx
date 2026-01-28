import { useApp } from '../../context/AppContext';
import { PERSONAS } from '../../utils/constants';

const tabs = [
  { key: PERSONAS.RESIDENT, label: 'Resident', icon: '🏠' },
  { key: PERSONAS.VOLUNTEER, label: 'Volunteer', icon: '🤝' },
  { key: PERSONAS.COORDINATOR, label: 'Coordinator', icon: '📊' },
];

export default function PersonaSwitcher() {
  const { state, dispatch } = useApp();

  return (
    <nav className="bg-slate-800 border-b border-slate-700 px-4 py-2">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <h1 className="text-lg font-bold text-white tracking-tight">
          Snow Together
        </h1>
        <div className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => dispatch({ type: 'SET_PERSONA', payload: tab.key })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                state.persona === tab.key
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <span className="mr-1.5">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
