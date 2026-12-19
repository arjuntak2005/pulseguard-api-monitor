import TopNavbar from './TopNavbar';
import SidebarRail from './SidebarRail';

export default function AppShell({ children, isPublic = false, hasOpenIncidents = false }) {
  return (
    <div className="app-shell">
      <TopNavbar hasOpenIncidents={hasOpenIncidents} />
      <div className="app-body">
        {!isPublic && <SidebarRail hasOpenIncidents={hasOpenIncidents} />}
        <main className="app-main">{children}</main>
      </div>
    </div>
  );
}
