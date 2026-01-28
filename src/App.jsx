import { useApp } from './context/AppContext';
import { PERSONAS } from './utils/constants';
import PersonaSwitcher from './components/common/PersonaSwitcher';
import ResidentContainer from './components/resident/ResidentContainer';
import VolunteerContainer from './components/volunteer/VolunteerContainer';
import AdminDashboard from './components/coordinator/AdminDashboard';

function AppContent() {
  const { state } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      <PersonaSwitcher />
      <main className="flex-1 flex flex-col">
        {state.persona === PERSONAS.RESIDENT && <ResidentContainer />}
        {state.persona === PERSONAS.VOLUNTEER && <VolunteerContainer />}
        {state.persona === PERSONAS.COORDINATOR && <AdminDashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
