import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Home } from './routes/Home.tsx';
import { Word } from './routes/Word.tsx';
import { PrepositionPractice, VerbPractice } from './routes/Practice.tsx';
import { Impressum } from './routes/Impressum.tsx';
import { Datenschutz } from './routes/Datenschutz.tsx';
import './index.css';
import { Layout } from './components/Layout.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/wort" element={<Navigate to="/" replace />} />
          <Route path="/impressum" element={<Impressum />} />
          <Route path="/datenschutz" element={<Datenschutz />} />
          <Route path="/wort/:word" element={<Word />} />
          <Route path="/ueben/:word" element={<VerbPractice />} />
          <Route path="/ueben/:word/praepositionen" element={<PrepositionPractice />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  </StrictMode>,
);
