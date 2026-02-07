import React, { useState } from 'react';
import AuditForm from './AuditForm';
import ResultsView from './ResultsView';
import Hero from './Hero';
import { Layers } from 'lucide-react';

function App() {
  const [showHero, setShowHero] = useState(true);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAudit = async ({ query, aspects, files }) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('query', query);
      // Backend auto-generates aspects now
      formData.append('top_k', 10);

      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch('http://localhost:8000/audit', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Audit failed');
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setResults(data);
    } catch (error) {
      console.error(error);
      alert("Error running audit: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (showHero) {
    return <Hero onStart={() => setShowHero(false)} />;
  }

  return (
    <div className="App">
      {!showHero && (
        <header style={{
          background: '#ffffff',
          borderBottom: '1px solid var(--border)',
          padding: '1rem 2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{
            background: 'var(--primary)',
            borderRadius: 8,
            padding: 6,
            display: 'flex'
          }}>
            <Layers color="white" size={24} />
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
            RAG<span style={{ fontWeight: 400 }}>Audit</span>
          </h1>
        </header>
      )}

      <main style={{ padding: '2rem 0' }}>
        {!results ? (
          <AuditForm onAudit={handleAudit} isLoading={loading} />
        ) : (
          <ResultsView results={results} onBack={() => setResults(null)} />
        )}
      </main>
    </div>
  );
}

export default App;
