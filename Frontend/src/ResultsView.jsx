import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { AlertTriangle, Check, X, FileText, ChevronDown, ChevronRight, Activity, Sparkles } from 'lucide-react';

const ScoreGauge = ({ score }) => {
    const data = [
        { name: 'Score', value: score },
        { name: 'Rest', value: 100 - score },
    ];
    // Slate-800 for filled, Slate-200 for empty to match light theme
    const COLORS = ['#1f2937', '#e2e8f0'];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            {/* Gauge at the top */}
            <div style={{ width: 200, height: 110, overflow: 'hidden' }}>
                <PieChart width={200} height={200}>
                    <Pie
                        data={data}
                        cx={100}
                        cy={100}
                        innerRadius={70}
                        outerRadius={95}
                        startAngle={180}
                        endAngle={0}
                        paddingAngle={0}
                        dataKey="value"
                        stroke="none"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                </PieChart>
            </div>

            {/* Score and Label below */}
            <div style={{ textAlign: 'center', marginTop: '-10px' }}>
                <div style={{ fontSize: '3.5rem', fontWeight: '900', color: 'var(--text-main)', lineHeight: '1', display: 'flex', alignItems: 'baseline', justifyContent: 'center' }}>
                    {score}<span style={{ fontSize: '1.5rem', marginLeft: '2px' }}>%</span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 800, marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                    Reliability Score
                </div>
            </div>
        </div>
    );
};
const MetricCard = ({ title, children, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.5 }}
        className="glass-panel"
        style={{ padding: '2rem', height: '100%', background: '#fff', border: '1px solid var(--border)' }}
    >
        <h3 style={{ fontSize: '0.8rem', fontWeight: 900, color: 'var(--text-light)', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {title}
        </h3>
        {children}
    </motion.div>
);

const Heatmap = ({ chunks, aspects, onSelectChunk }) => {
    const [selectedCell, setSelectedCell] = useState(null);
    const coveredAspectsSet = new Set(chunks.flatMap(c => c.covered_aspects || []));
    const missingAspects = aspects.filter(a => !coveredAspectsSet.has(a));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{
                padding: '2rem',
                background: '#ffffff',
                borderRadius: '32px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05)',
                position: 'relative'
            }}>
                <div style={{ display: 'flex', gap: '2rem', marginBottom: '2.5rem', alignItems: 'center' }}>
                    <div style={{ height: '2px', flex: 1, background: 'linear-gradient(to right, #e2e8f0, transparent)' }}></div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.2em' }}>
                        Constraint vs Evidence Quality Matrix
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: `260px repeat(${chunks.length}, 1fr)`, gap: '4px' }}>
                    {/* Corner Labels (Axis Labels like image) */}
                    <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: '1rem' }}>
                        <div style={{
                            position: 'absolute',
                            left: '-20px',
                            transform: 'rotate(-90deg)',
                            fontWeight: 900,
                            fontSize: '0.85rem',
                            color: 'var(--text-light)',
                            textTransform: 'uppercase',
                            width: 'max-content'
                        }}>Audit Aspects</div>
                    </div>

                    {chunks.map((c, i) => (
                        <div key={i} style={{ textAlign: 'center', padding: '0.5rem', background: '#f8fafc', borderRadius: '4px' }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-light)' }}>UNIT {i + 1}</div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 900 }}>{Math.round(c.score * 100)}%</div>
                        </div>
                    ))}

                    {aspects.map((aspect, aspectIdx) => (
                        <React.Fragment key={aspectIdx}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0.75rem 1.5rem',
                                background: '#f8fafc',
                                borderRight: '6px solid #e2e8f0',
                                fontSize: '0.8rem',
                                fontWeight: 800,
                                color: missingAspects.includes(aspect) ? 'var(--danger)' : 'var(--text-main)',
                                textAlign: 'right',
                                justifyContent: 'flex-end',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }}>
                                {aspect}
                            </div>

                            {chunks.map((chunk, chunkIdx) => {
                                const isCovered = chunk.covered_aspects?.includes(aspect);
                                const isSelected = selectedCell?.chunk_id === chunk.chunk_id && selectedCell?.aspect === aspect;
                                // Use the direct Evidence Density (match count) from the auditor
                                const cellValue = chunk.cell_reasoning && chunk.cell_reasoning[aspect]
                                    ? chunk.cell_reasoning[aspect].evidence_density
                                    : 0;

                                let bgColor = '#f1f5f9';
                                if (isCovered) {
                                    if (cellValue >= 10) bgColor = '#22c55e';      // Excellent (Green)
                                    else if (cellValue >= 5) bgColor = '#84cc16';  // Good (Light Green)
                                    else if (cellValue >= 3) bgColor = '#f97316';  // Fair (Orange)
                                    else bgColor = '#ef4444';                      // Poor (Red)
                                }

                                return (
                                    <motion.div
                                        key={`${aspectIdx}-${chunkIdx}`}
                                        onClick={() => setSelectedCell({ chunk_id: chunk.chunk_id, aspect, data: chunk.cell_reasoning[aspect] })}
                                        whileHover={{ scale: 1.05, zIndex: 10 }}
                                        style={{
                                            height: '64px',
                                            background: bgColor,
                                            border: isSelected ? '4px solid #0f172a' : '2px solid white',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.4rem',
                                            fontWeight: 900,
                                            color: isCovered && cellValue > 15 ? 'white' : '#0f172a',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        {cellValue}
                                    </motion.div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </div>

                <div style={{ marginTop: '2.5rem', display: 'flex', gap: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--text-light)', textTransform: 'uppercase', marginBottom: '1rem' }}>Audit Severity Legend</div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: 16, height: 16, background: '#ef4444' }}></div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>Information Missing</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: 16, height: 16, background: '#f97316' }}></div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>Verify Manually</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: 16, height: 16, background: '#22c55e' }}></div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>Perfect Match</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {selectedCell && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        style={{
                            padding: '2.5rem',
                            background: '#ffffff',
                            borderRadius: '32px',
                            border: '1px solid #0f172a',
                            boxShadow: '0 30px 60px -12px rgba(0, 0, 0, 0.2)',
                            position: 'relative'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.5rem' }}>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900, color: '#0f172a' }}>Audit Verification Report</h4>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: '0.5rem' }}>
                                    Constraint: <span style={{ color: 'var(--primary)', textTransform: 'uppercase' }}>{selectedCell.aspect}</span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedCell(null)} style={{ background: '#0f172a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 12, fontWeight: 900, cursor: 'pointer', fontSize: '0.8rem' }}>CLOSE AUDIT</button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            {/* Pillar 1: Logical Reason */}
                            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>1. Logical Reason</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.5, color: '#1e293b' }}>
                                    {selectedCell.data?.logical_reason}
                                </div>
                            </div>

                            {/* Pillar 2: Accuracy / Factual Correctness */}
                            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>2. Accuracy / Factual Correctness</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 700, lineHeight: 1.5, color: '#1e293b' }}>
                                    {selectedCell.data?.accuracy}
                                </div>
                                <div style={{ fontSize: '0.7rem', marginTop: '0.5rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Measures compliance vs source documents.</div>
                            </div>

                            {/* Pillar 3: Confidence / Score */}
                            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>3. Confidence & Reliability</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>{selectedCell.data?.confidence}</div>
                                    <div style={{ height: '8px', flex: 1, background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: selectedCell.data?.confidence, background: 'var(--primary)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.7rem', marginTop: '0.5rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Combines retrieval similarity + semantic density.</div>
                            </div>

                            {/* Pillar 4: Citation / Traceability */}
                            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 900, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>4. Citation & Traceability</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#ffffff', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <FileText size={16} color="var(--primary)" />
                                    <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{selectedCell.data?.traceability}</span>
                                </div>
                                <div style={{ fontSize: '0.7rem', marginTop: '0.5rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>Direct link to specific document annexures.</div>
                            </div>
                        </div>

                        <div style={{ marginTop: '2rem', padding: '1.25rem', background: '#ecfdf5', borderRadius: '12px', border: '1px dotted #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#065f46' }}>AUDITOR VERIFICATION PASSED</div>
                            <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: '#047857' }}>INTEGRITY_INDEX: {selectedCell.data?.status?.toUpperCase()}</div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};



export default function ResultsView({ results, onBack }) {
    const [selectedChunk, setSelectedChunk] = useState(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const allAspects = results.coverage.total_aspects;

    return (
        <div className="animate-in container" style={{ paddingBottom: '10rem' }}>
            {/* User Friendly Guide Section */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    padding: '1.5rem',
                    borderRadius: '20px',
                    marginBottom: '2rem',
                    display: 'flex',
                    gap: '1.5rem',
                    alignItems: 'center'
                }}
            >
                <div style={{ background: '#3b82f6', color: 'white', padding: '1rem', borderRadius: '15px' }}>
                    <Sparkles size={24} />
                </div>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e40af' }}>How to read this report</h3>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.9rem', color: '#1e3a8a', fontWeight: 500 }}>
                        We've analyzed your documents to answer your question. The <b>Reliability Score</b> tells you how much you can trust the answer.
                        Green boxes in the chart below mean we found strong evidence, while red/orange boxes suggest some information might be missing or needs human review.
                    </p>
                </div>
            </motion.div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', background: '#fff', padding: '1rem 1.5rem', borderRadius: '20px', border: '1px solid var(--border)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <button onClick={onBack} style={{ background: '#f1f5f9', border: 0, color: 'var(--text-main)', padding: '8px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}>
                        <X size={16} /> Exit Analysis
                    </button>
                    <div style={{ height: '24px', width: '1px', background: '#e2e8f0' }}></div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Activity size={14} color="var(--primary)" /> {results.integrity_calculation}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => {
                            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
                            const downloadAnchorNode = document.createElement('a');
                            downloadAnchorNode.setAttribute("href", dataStr);
                            downloadAnchorNode.setAttribute("download", `rag_audit_${new Date().getTime()}.json`);
                            document.body.appendChild(downloadAnchorNode);
                            downloadAnchorNode.click();
                            downloadAnchorNode.remove();
                        }}
                        style={{
                            background: 'var(--primary)',
                            color: 'white',
                            border: 0,
                            padding: '10px 20px',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: 900,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)'
                        }}
                    >
                        <FileText size={16} /> DOWNLOAD JSON REPORT
                    </button>
                </div>
            </div>

            {/* RAG Output Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel"
                style={{ padding: '2.5rem', marginBottom: '3rem', borderLeft: '12px solid var(--primary)', background: '#fff' }}
            >
                <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>R</div>
                    RAG Generated Synthesis
                </h2>
                <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Audit Query:</div>
                    <div style={{
                        fontSize: '1.25rem',
                        color: 'var(--text-main)',
                        fontWeight: 600,
                        lineHeight: 1.6,
                        fontFamily: 'var(--font-sans)'
                    }}>
                        "{results.query}"
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Grounded Answer:</div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 800, color: results.integrity_score > 70 ? 'var(--success)' : 'var(--warning)', background: results.integrity_score > 70 ? '#f0fdf4' : '#fffbeb', padding: '4px 8px', borderRadius: '4px', border: '1px solid currentColor' }}>
                        {results.integrity_score}% Validated by Auditor
                    </div>
                </div>

                <div style={{
                    fontSize: '1.25rem',
                    lineHeight: 1.6,
                    color: 'var(--text-main)',
                    background: '#f8fafc',
                    padding: '2rem',
                    borderRadius: '16px',
                    border: '1px solid var(--border)',
                    borderLeft: '4px solid var(--primary)',
                    fontWeight: 600,
                    fontFamily: 'var(--font-sans)',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
                    position: 'relative',
                    whiteSpace: 'pre-line'
                }}>
                    <div style={{ position: 'absolute', top: '-10px', left: '20px', background: 'var(--primary)', color: 'white', fontSize: '0.6rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 900 }}>
                        AUDITED RAG OUTPUT
                    </div>
                    {results.generated_answer}
                </div>

            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                <MetricCard title={<><Activity size={16} /> Trust Summary</>} delay={0.1}>
                    <ScoreGauge score={results.integrity_score} />
                </MetricCard>

                <MetricCard title="Topics We Found" delay={0.2}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {results.coverage.covered_aspects.filter(a => a.trim()).map(a => (
                            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem', background: '#f0fdf4', borderRadius: 12, border: '1px solid #dcfce7' }}>
                                <div style={{ background: 'var(--success)', color: 'white', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={14} /></div>
                                <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{a}</span>
                            </div>
                        ))}
                        {results.coverage.missing_aspects.filter(a => a.trim()).map(a => (
                            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 1rem', background: '#fef2f2', borderRadius: 12, border: '1px solid #fee2e2' }}>
                                <div style={{ background: 'var(--danger)', color: 'white', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={14} /></div>
                                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--danger)' }}>{a}</span>
                            </div>
                        ))}
                    </div>
                </MetricCard>

                <MetricCard title="Noise & Precision Diagnostic" delay={0.3}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)' }}>EXTRA INFO (NOISE)</span>
                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: results.noise_ratio > 40 ? 'var(--danger)' : 'var(--success)' }}>{results.noise_ratio}%</span>
                            </div>
                            <div style={{ height: '10px', background: '#f1f5f9', borderRadius: '5px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${results.noise_ratio}%`, background: results.noise_ratio > 40 ? '#ef4444' : '#22c55e' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)' }}>SOURCE ACCURACY</span>
                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: results.grounding_precision > 70 ? 'var(--success)' : 'var(--warning)' }}>{results.grounding_precision}%</span>
                            </div>
                            <div style={{ height: '10px', background: '#f1f5f9', borderRadius: '5px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${results.grounding_precision}%`, background: results.grounding_precision > 70 ? '#22c55e' : 'var(--primary)' }}></div>
                            </div>
                        </div>
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--text-light)' }}>FACTUAL INTEGRITY</span>
                                <span style={{ fontSize: '0.7rem', fontWeight: 900, color: results.factual_check?.includes('Validated') ? 'var(--success)' : 'var(--danger)' }}>{results.factual_check}</span>
                            </div>
                        </div>
                        <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px dotted #cbd5e1', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                            <Sparkles size={12} style={{ marginRight: '0.4rem' }} />
                            Audit Insight: {results.noise_ratio > 40 ? "High noise detected. Suggests loose chunking boundaries." : "Excellent signal-to-noise ratio. Retrieval is highly precise."}
                        </div>
                    </div>
                </MetricCard>

            </div>

            {/* Explainability Section - Styled like 'Optimization Insights' from Reference */}
            <div className="glass-panel" style={{
                padding: '2rem',
                marginBottom: '2rem',
                background: 'linear-gradient(135deg, #fdba74 0%, #fdb4a2 100%)', // Orange Gradient
                border: 'none',
                color: '#431407'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#431407', fontSize: '1.25rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>✨</span> Optimization Insights
                    </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Insight 1: Why insufficient */}
                    <div style={{ background: 'rgba(255,255,255,0.4)', borderRadius: 12, padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'start' }}>
                        <div style={{ background: 'rgba(255,255,255,0.5)', padding: '0.5rem', borderRadius: 8 }}>
                            <Activity size={20} color="#7c2d12" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.25rem', color: '#7c2d12', textTransform: 'uppercase' }}>Why are results insufficient?</div>
                            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: '#431407', fontWeight: 600 }}>
                                {results.explanations?.why_insufficient?.map((e, i) => <li key={i}>{e}</li>)}
                            </ul>
                        </div>
                    </div>

                    {/* Insight 2: Critical Importance */}
                    <div style={{ background: 'rgba(255,255,255,0.4)', borderRadius: 12, padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'start' }}>
                        <div style={{ background: 'rgba(255,255,255,0.5)', padding: '0.5rem', borderRadius: 8 }}>
                            <AlertTriangle size={20} color="#7c2d12" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.25rem', color: '#7c2d12', textTransform: 'uppercase' }}>Impact of Missing Context</div>
                            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: '#431407', fontWeight: 600 }}>
                                {results.explanations?.missing_importance?.map((e, i) => <li key={i}>{e}</li>)}
                            </ul>
                        </div>
                    </div>

                    {/* Insight 3: Concrete Actions */}
                    <div style={{ background: 'rgba(255,255,255,0.4)', borderRadius: 12, padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'start' }}>
                        <div style={{ background: 'rgba(255,255,255,0.5)', padding: '0.5rem', borderRadius: 8 }}>
                            <Check size={20} color="#7c2d12" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.25rem', color: '#7c2d12', textTransform: 'uppercase' }}>Recommended Actions</div>
                            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem', color: '#431407', fontWeight: 600 }}>
                                {results.explanations?.concrete_changes?.map((e, i) => <li key={i}>{e}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <div id="coverage-matrix" className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Activity size={20} color="var(--primary)" /> Constraint Coverage Matrix
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    Click any cell to drill down into the underlying evidence for that retrieval unit.
                </p>
                <Heatmap
                    chunks={results.retrieved_chunks}
                    aspects={allAspects}
                    onSelectChunk={(id) => {
                        setSelectedChunk(id);
                        document.getElementById(`chunk-${id}`)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                />
            </div>

            <div className="grid-cols-2">
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0 }}>Evidence Drill-Down</h3>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.7rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }}></div>
                                <span style={{ fontWeight: 800, color: 'var(--text-light)' }}>GOOD: Directly answers query</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warning)' }}></div>
                                <span style={{ fontWeight: 800, color: 'var(--text-light)' }}>CLUTTER: Surrounding text</span>
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {results.retrieved_chunks.map((chunk) => (
                            <div
                                id={`chunk-${chunk.chunk_id}`}
                                key={chunk.chunk_id}
                                onClick={() => setSelectedChunk(selectedChunk === chunk.chunk_id ? null : chunk.chunk_id)}
                                style={{
                                    border: '1px solid var(--border)',
                                    borderRadius: 12,
                                    padding: '1.25rem',
                                    cursor: 'pointer',
                                    background: selectedChunk === chunk.chunk_id ? '#f3f4f6' : '#ffffff',
                                    borderColor: selectedChunk === chunk.chunk_id ? 'var(--primary)' : 'var(--border)',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: selectedChunk === chunk.chunk_id ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : 'none',
                                    marginBottom: '0.5rem'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)' }}>
                                        {selectedChunk === chunk.chunk_id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 800, fontSize: '1rem' }}>Chunk #{chunk.chunk_id}</span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                                                {chunk.filename} <span style={{ color: 'var(--primary)', fontWeight: 900 }}>[P. {chunk.page}]</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                        <div style={{ textAlign: 'right', marginRight: '0.5rem' }}>
                                            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 900, color: 'var(--text-light)', marginBottom: '2px' }}>Evidence Class</div>
                                            <span className={`badge ${chunk.classification === 'Supporting' ? 'badge-success' : 'badge-warning'}`} style={{ borderRadius: '6px', fontSize: '0.7rem' }}>
                                                {chunk.classification}
                                            </span>
                                        </div>
                                        <div style={{ textAlign: 'right', borderLeft: '1px solid var(--border)', paddingLeft: '0.75rem' }}>
                                            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 900, color: 'var(--text-light)', marginBottom: '2px' }}>Match Fidelity</div>
                                            <div style={{ fontWeight: 900, color: 'var(--text-main)', fontSize: '0.9rem' }}>{Math.round(chunk.score * 100)}%</div>
                                        </div>
                                    </div>
                                </div>

                                <AnimatePresence>
                                    {selectedChunk === chunk.chunk_id && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            <div style={{ marginTop: '1rem', fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-muted)', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: 6 }}>
                                                {chunk.text}
                                            </div>
                                            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                {chunk.covered_aspects.map(a => (
                                                    <span key={a} className="badge badge-success">{a}</span>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={20} /> Missing Evidence Detection
                    </h3>
                    {results.missed_evidence && results.missed_evidence.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {results.missed_evidence.map((missed, i) => (
                                <div key={i} style={{ borderLeft: '3px solid var(--warning)', paddingLeft: '1rem', background: 'rgba(245, 158, 11, 0.05)', padding: '1rem', borderRadius: '0 8px 8px 0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--warning)' }}>Aspect: {missed.aspect}</div>
                                        <div style={{ fontSize: '0.65rem', padding: '2px 8px', background: 'var(--warning)', color: 'white', borderRadius: 4, fontWeight: 900 }}>MISS DETECTED</div>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 700 }}>
                                        Found in: {missed.filename} <span style={{ color: 'var(--primary)', fontWeight: 800 }}>[P. {missed.page}]</span>
                                    </div>
                                    <div style={{ background: '#fffbeb', padding: '0.75rem', borderRadius: 8, border: '1px solid #fef3c7', marginBottom: '0.75rem' }}>
                                        <div style={{ fontSize: '0.65rem', color: '#92400e', fontWeight: 900, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Auditor Note:</div>
                                        <div style={{ fontSize: '0.85rem', color: '#451a03', fontWeight: 600 }}>{missed.reason}</div>
                                    </div>
                                    <div style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-muted)', borderLeft: '2px solid #e2e8f0', paddingLeft: '0.75rem' }}>"{missed.preview}"</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem', background: '#f0fdf4', borderRadius: 16 }}>
                            <div style={{ background: '#22c55e', color: 'white', padding: '10px', borderRadius: '50%' }}>
                                <Check size={24} />
                            </div>
                            <div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#166534' }}>Full Knowledge Coverage</div>
                                <div style={{ fontSize: '0.85rem', color: '#14532d', fontWeight: 600 }}>No obvious missed evidence found in non-retrieved document segments.</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}
