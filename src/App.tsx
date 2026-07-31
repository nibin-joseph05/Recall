import { useState } from 'react';
import { usePermissions } from './features/permissions/usePermissions';
import { PermissionsOnboarding } from './features/permissions/PermissionsOnboarding';
import { SystemCheck } from './features/permissions/SystemCheck';
import { OverlayLayout } from './features/overlay/OverlayLayout';

function App() {
  const { permissions, isOnboardingComplete, isChecking, requestAll, completeOnboarding } =
    usePermissions();
  const [systemChecked, setSystemChecked] = useState(false);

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

  if (!systemChecked) {
    return <SystemCheck onComplete={() => setSystemChecked(true)} />;
  }

  return <OverlayLayout />;
}

export default App;
