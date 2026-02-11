import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { SearchPage } from './pages/SearchPage';
import { ResultsPage } from './pages/ResultsPage';
import { StatusPage } from './pages/StatusPage';
import { CompletionPage } from './pages/CompletionPage';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/purchase/:requestId" element={<StatusPage />} />
          <Route path="/complete/:requestId" element={<CompletionPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
