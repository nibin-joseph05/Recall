import { usePermissions } from './features/permissions/usePermissions';
import { PermissionsOnboarding } from './features/permissions/PermissionsOnboarding';
import { OverlayLayout } from './features/overlay/OverlayLayout';

function App() {
  const { permissions, isOnboardingComplete, isChecking, requestAll, completeOnboarding } =
    usePermissions();

  if (!isOnboardingComplete) {
    return (
      <PermissionsOnboarding
        permissions={permissions}
        isChecking={isChecking}
        onRequestAll={requestAll}
        onComplete={completeOnboarding}
      />
    );
  }

  return <OverlayLayout />;
}

export default App;
