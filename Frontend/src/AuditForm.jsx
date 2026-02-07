import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Search, CheckCircle, FileText, X } from 'lucide-react';

export default function AuditForm({ onAudit, isLoading }) {
    const [query, setQuery] = useState('');
    const [files, setFiles] = useState([]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (files.length === 0) return alert("Please upload documents");

        onAudit({ query, files });
    };

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        setFiles(prev => {
            // Deduplicate by name and size to prevent accidental double uploads
            const existingNames = new Set(prev.map(f => `${f.name}-${f.size}`));
            const uniqueNew = newFiles.filter(f => !existingNames.has(`${f.name}-${f.size}`));
            return [...prev, ...uniqueNew];
        });
        // Clear input value to allow selecting same files/triggering change again
        e.target.value = '';
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel"
            style={{ padding: '2rem', maxWidth: '600px', margin: '2rem auto' }}
        >
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Start New Audit</h2>
                <p style={{ color: 'var(--text-muted)' }}>Upload your knowledge base and define parameters</p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>User Query</label>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                        Enter the question or prompt you want to test against your documents. <br />
                        <span style={{ fontStyle: 'italic', opacity: 0.8 }}>(e.g. "How does the system handle ambiguous user inputs?")</span>
                    </p>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: 'var(--text-muted)' }} />
                        <input
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="Type your query here..."
                            style={{ paddingLeft: '3rem' }}
                        />
                    </div>
                </div>



                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Knowledge Base (PDF/Text)</label>
                    <div
                        style={{
                            border: '2px dashed var(--border)',
                            borderRadius: '12px',
                            padding: '3rem 2rem',
                            textAlign: 'center',
                            background: '#f9fafb',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => e.target.style.borderColor = 'var(--primary)'}
                        onMouseLeave={(e) => e.target.style.borderColor = 'var(--border)'}
                        onClick={() => document.getElementById('file-upload').click()}
                    >
                        <div style={{ background: '#e0f2fe', width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                            <Upload size={24} style={{ color: '#0284c7' }} />
                        </div>
                        <p style={{ margin: 0, fontWeight: 500, color: 'var(--text-main)' }}>
                            {files.length > 0 ? `${files.length} files selected` : "Click to upload knowledge base"}
                        </p>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>PDF, TXT supported</p>
                        <input
                            id="file-upload"
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </div>
                    {files.length > 0 && (
                        <div style={{ marginTop: '1.5rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                                Prepared Documents ({files.length})
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {files.map((f, i) => (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        key={`${f.name}-${i}`}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            padding: '0.75rem 1rem',
                                            background: '#fff',
                                            border: '1px solid var(--border)',
                                            borderRadius: '8px',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <FileText size={16} color="var(--primary)" />
                                            <span style={{ fontWeight: 600 }}>{f.name}</span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({(f.size / 1024).toFixed(1)} KB)</span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeFile(i)}
                                            style={{
                                                background: 'transparent',
                                                border: 0,
                                                color: 'var(--danger)',
                                                cursor: 'pointer',
                                                padding: '4px',
                                                borderRadius: '4px'
                                            }}
                                            onMouseEnter={(e) => e.target.style.background = '#fee2e2'}
                                            onMouseLeave={(e) => e.target.style.background = 'transparent'}
                                        >
                                            <X size={16} />
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <button type="submit" className="btn" disabled={isLoading}>
                    {isLoading ? "Auditing..." : "Run Integrity Audit"}
                </button>

            </form>
        </motion.div>
    );
}
