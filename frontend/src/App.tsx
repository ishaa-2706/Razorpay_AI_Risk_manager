import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { TransactionDetail } from './pages/TransactionDetail';
import { AbuseRings } from './pages/AbuseRings';
import { RingDetail } from './pages/RingDetail';
import { Analytics } from './pages/Analytics';
import { ModelInsights } from './pages/ModelInsights';
import { SystemHealth } from './pages/SystemHealth';
import { fetchHealth } from './services/api';

export const App: React.FC = () => {
  const [inferenceMode, setInferenceMode] = useState<string>('DEV_MOCK_INFERENCE');

  useEffect(() => {
    fetchHealth()
      .then((res) => setInferenceMode(res.inference_mode))
      .catch((err) => console.error(err));
  }, []);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#0B0F17] text-slate-100 font-sans">
        {/* Left Sidebar */}
        <Sidebar inferenceMode={inferenceMode} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 pb-12 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/transactions/:transactionId" element={<TransactionDetail />} />
              <Route path="/rings" element={<AbuseRings />} />
              <Route path="/rings/:id" element={<RingDetail />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/model-insights" element={<ModelInsights />} />
              <Route path="/system-health" element={<SystemHealth />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
