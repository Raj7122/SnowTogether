import StatsPanel from './StatsPanel';
import HeatmapView from './HeatmapView';
import RequestTable from './RequestTable';

export default function AdminDashboard() {
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        <h2 className="text-xl font-bold text-white">Coordinator Dashboard</h2>
        <StatsPanel />
        <HeatmapView />
        <RequestTable />
      </div>
    </div>
  );
}
