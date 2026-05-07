import { useUiStore } from './store/uiStore';
import { useProjectStore } from './store/projectStore';
import { Header } from './components/layout/Header';
import { Stepper } from './components/layout/Stepper';
import { WelcomeScreen } from './features/importer/WelcomeScreen';
import { ImporterScreen } from './features/importer/ImporterScreen';
import { EditorScreen } from './features/editor/EditorScreen';
import { N8nSettingsScreen } from './features/editor/N8nSettingsScreen';
import { WorkflowEditorScreen } from './features/workflow/WorkflowEditorScreen';
import { PreviewScreen } from './features/preview/PreviewScreen';

export default function App() {
  const currentStep = useUiStore(s => s.currentStep);
  const config      = useProjectStore(s => s.config);
  const hasProject  = !!config;

  function renderScreen() {
    switch (currentStep) {
      case 0: return <WelcomeScreen />;
      case 1: return <ImporterScreen />;
      case 2: return <EditorScreen />;
      case 3: return <N8nSettingsScreen />;
      case 4: return <WorkflowEditorScreen />;
      case 5: return <PreviewScreen />;
      default: return <WelcomeScreen />;
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#F1F5F9',
      fontFamily: "'Cairo', 'Segoe UI', Tahoma, sans-serif",
      direction: 'rtl',
    }}>
      <Header />
      {(currentStep > 0 || hasProject) && <Stepper />}
      <main>{renderScreen()}</main>
    </div>
  );
}
