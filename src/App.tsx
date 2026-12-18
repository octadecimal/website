import { MockupExplorer } from './components/MockupExplorer';
import { getMockupById } from './mockups/registry';

export function App() {
  const params = new URLSearchParams(window.location.search);
  const isStandalone = params.get('standalone') === '1';

  if (isStandalone) {
    const mockup = getMockupById(params.get('mockup'));
    const MockupComponent = mockup.component;
    return <MockupComponent />;
  }

  return <MockupExplorer />;
}
