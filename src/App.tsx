import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { assignments, assignmentsMap, defaultAssignment } from './assignments';
import { ThemeToggle } from './helpers/ThemeToggle';

const SIDEBAR_STORAGE_KEY = 'sidebarOpen';

// Collapsed unless this browser last left it open.
function initialSidebarOpen() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    // Storage can be blocked; start collapsed.
    return false;
  }
}

function App() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedAssignmentId = searchParams.get('example') || defaultAssignment;
  const selectedAssignment = assignmentsMap.get(selectedAssignmentId);
  const SelectedComponent = selectedAssignment?.component;
  const [sidebarOpen, setSidebarOpen] = useState(initialSidebarOpen);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarOpen));
    } catch {
      // Storage can be blocked; the sidebar still works for this visit.
    }
  }, [sidebarOpen]);

  const handleSelectAssignment = useCallback(
    (assignmentId: string) => {
      setSearchParams({ example: assignmentId });
    },
    [setSearchParams],
  );

  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        toggleSidebar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSidebar]);

  return (
    <div className="w-screen h-screen flex bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      {/* Left Sidebar - Navigation. Collapses to a narrow rail that keeps the open button and theme toggle. */}
      <aside
        className={`shrink-0 flex flex-col overflow-hidden border-r border-gray-300 transition-[width] duration-200 dark:border-gray-700 ${
          sidebarOpen ? 'w-[250px]' : 'w-12'
        }`}
      >
        {/* Laid out at full width even when collapsed, so nothing reflows while it slides. */}
        <div className="flex w-[250px] flex-1 min-h-0 flex-col py-2">
          <div className="flex items-center gap-2 px-2">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-expanded={sidebarOpen}
              aria-controls="assignment-nav"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              title={`${sidebarOpen ? 'Collapse' : 'Expand'} sidebar (Esc)`}
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={`h-5 w-5 fill-none stroke-current stroke-2 transition-transform duration-200 [stroke-linecap:round] [stroke-linejoin:round] ${
                  sidebarOpen ? 'rotate-180' : ''
                }`}
              >
                <path d="M13 6l6 6-6 6M5 6l6 6-6 6" />
              </svg>
            </button>
            <h2 className={`text-lg font-semibold transition-opacity ${sidebarOpen ? '' : 'invisible opacity-0'}`}>
              Assignments
            </h2>
          </div>

          {/* invisible (not just clipped) so collapsed links leave the tab order. */}
          <nav
            id="assignment-nav"
            className={`mt-3 flex-1 min-h-0 space-y-2 overflow-y-auto px-4 transition-opacity ${
              sidebarOpen ? '' : 'invisible opacity-0'
            }`}
          >
            {assignments.map((assignment) => (
              <button
                key={assignment.id}
                onClick={() => handleSelectAssignment(assignment.id)}
                className={`w-full text-left px-3 py-2 rounded transition-colors ${
                  selectedAssignmentId === assignment.id
                    ? 'font-bold bg-gray-100 dark:bg-gray-800'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-900'
                }`}
              >
                {assignment.name}
              </button>
            ))}
          </nav>

          <div className="px-2 pt-2">
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Right Content - Visualization */}
      <div className="flex-1 min-w-0 flex items-center justify-center overflow-auto">
        {SelectedComponent ? <SelectedComponent /> : <div>Example not found</div>}
      </div>
    </div>
  );
}

export default App;
