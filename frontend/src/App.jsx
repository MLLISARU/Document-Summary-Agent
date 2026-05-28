import React, { useState, useEffect, useRef } from 'react';
import { examples } from './examples';

function parseInline(text) {
  if (!text) return '';
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i}>{part}</strong>;
    }
    const codeParts = part.split(/`([^`]+)`/g);
    return codeParts.map((subPart, j) => {
      if (j % 2 === 1) {
        return (
          <code
            key={j}
            style={{
              fontFamily: 'var(--font-mono)',
              backgroundColor: 'rgba(255,255,255,0.08)',
              padding: '0.15rem 0.3rem',
              borderRadius: '4px',
              color: '#38bdf8',
              fontSize: '0.85em'
            }}
          >
            {subPart}
          </code>
        );
      }
      return subPart;
    });
  });
}

function parseMarkdown(md) {
  if (!md) return null;
  const lines = md.split('\n');
  const elements = [];
  let inList = false;
  let listItems = [];

  const flushList = (key) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${key}`} style={{ marginBottom: '1rem', paddingLeft: '1.5rem', listStyleType: 'disc' }}>
          {listItems}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Horizontal Rule
    if (trimmed === '---') {
      flushList(index);
      inList = false;
      elements.push(<hr key={index} style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />);
      return;
    }

    // Heading 1
    if (trimmed.startsWith('# ')) {
      flushList(index);
      inList = false;
      elements.push(
        <h1 key={index} style={{ fontSize: '1.65rem', fontFamily: 'var(--font-display)', fontWeight: '700', color: 'white', marginTop: '1.5rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
          {parseInline(trimmed.slice(2))}
        </h1>
      );
      return;
    }

    // Heading 2
    if (trimmed.startsWith('## ')) {
      flushList(index);
      inList = false;
      elements.push(
        <h2 key={index} style={{ fontSize: '1.35rem', fontFamily: 'var(--font-display)', fontWeight: '700', color: 'white', marginTop: '1.25rem', marginBottom: '0.6rem' }}>
          {parseInline(trimmed.slice(3))}
        </h2>
      );
      return;
    }

    // Heading 3
    if (trimmed.startsWith('### ')) {
      flushList(index);
      inList = false;
      elements.push(
        <h3 key={index} style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', fontWeight: '700', color: 'white', marginTop: '1rem', marginBottom: '0.5rem' }}>
          {parseInline(trimmed.slice(4))}
        </h3>
      );
      return;
    }

    // Bullet list item
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      inList = true;
      listItems.push(
        <li key={`li-${index}`} style={{ marginBottom: '0.4rem', color: '#e5e7eb' }}>
          {parseInline(trimmed.slice(2))}
        </li>
      );
      return;
    }

    // Text paragraph or empty
    if (trimmed === '') {
      flushList(index);
      inList = false;
      return;
    }

    // Normal line
    flushList(index);
    inList = false;
    elements.push(
      <p key={index} style={{ marginBottom: '1rem', color: '#d1d5db' }}>
        {parseInline(line)}
      </p>
    );
  });

  flushList('final');
  return elements;
}

function App() {
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [file, setFile] = useState(null);
  const [selectedExample, setSelectedExample] = useState(null);
  
  // Settings
  const [audience, setAudience] = useState('Senior Managers');
  const [maxWords, setMaxWords] = useState(200);
  const [formatStyle, setFormatStyle] = useState('bullet points');
  const [highlightObjectives, setHighlightObjectives] = useState(true);
  const [highlightChallenges, setHighlightChallenges] = useState(true);
  const [highlightOutcomes, setHighlightOutcomes] = useState(true);
  const [customInstructions, setCustomInstructions] = useState('');

  // Execution States
  const [isProcessing, setIsProcessing] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [summaryOutput, setSummaryOutput] = useState('');
  const [errorText, setErrorText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  
  const terminalEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check backend status on mount to check if Groq API key is configured
  useEffect(() => {
    fetch('http://localhost:8000/api/status')
      .then(res => res.json())
      .then(data => {
        setIsDemoMode(data.is_demo);
      })
      .catch(err => {
        console.error('Failed to fetch backend status:', err);
      });
  }, []);

  // Auto-scroll terminal logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Drag & drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setSelectedExample(null); // Clear example selection
      setErrorText('');
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setSelectedExample(null); // Clear example selection
      setErrorText('');
    }
  };

  const selectExample = (ex) => {
    setSelectedExample(ex);
    setFile(null); // Clear file selection
    setErrorText('');
  };

  const clearSelection = () => {
    setFile(null);
    setSelectedExample(null);
    setErrorText('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Helper to add lines to terminal with artificial delay to feel "agentic"
  const addTerminalLogsSequentially = async (logList, baseLogsLength) => {
    for (let i = 0; i < logList.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 550));
      setTerminalLogs(prev => [...prev, logList[i]]);
    }
  };

  const executeSummarization = async () => {
    if (!file && !selectedExample) {
      setErrorText('Please select an example or upload a file first.');
      return;
    }

    setIsProcessing(true);
    setErrorText('');
    setSummaryOutput('');
    
    // Initial logs to show agent is warming up
    const initialSteps = [
      `🔄 Initializing DocuBrief AI Agent Cluster...`,
      `⚙️ Target Audience Profile set to: "${audience}"`,
      `📏 Constraint Checker activated: Word limit < ${maxWords} words`,
      `📄 Target format specified: "${formatStyle}"`,
    ];
    setTerminalLogs(initialSteps);

    const formData = new FormData();
    formData.append('audience', audience);
    formData.append('max_words', maxWords);
    formData.append('format_style', formatStyle);
    formData.append('highlight_objectives', highlightObjectives);
    formData.append('highlight_challenges', highlightChallenges);
    formData.append('highlight_outcomes', highlightOutcomes);
    formData.append('custom_instructions', customInstructions);

    if (file) {
      formData.append('file', file);
      initialSteps.push(`📂 Uploading document: "${file.name}" (${(file.size / 1024).toFixed(1)} KB)`);
    } else {
      // Create a virtual text file from mock content to send to backend
      const blob = new Blob([selectedExample.content], { type: 'text/plain' });
      formData.append('file', new File([blob], selectedExample.filename));
      initialSteps.push(`📂 Loading preloaded example template: "${selectedExample.title}"`);
    }

    // Start printing initial logs
    await addTerminalLogsSequentially([
      `🔍 Detecting file schema...`,
      `🖥️ Contacting FastAPI agent pipeline (http://localhost:8000)...`
    ], initialSteps.length);

    try {
      const response = await fetch('http://localhost:8000/api/summarize', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorDetail = await response.json().catch(() => ({ detail: 'Unknown network error' }));
        throw new Error(errorDetail.detail || `Server returned status ${response.status}`);
      }

      const data = await response.json();
      
      // Add server execution logs sequentially
      if (data.steps && data.steps.length > 0) {
        await addTerminalLogsSequentially(
          data.steps.map(step => `🤖 Agent step: ${step}`),
          0
        );
      }
      
      await addTerminalLogsSequentially([
        `✨ Summary synthesized successfully! Rendering output panel.`
      ]);
      
      setSummaryOutput(data.summary);
      if (data.is_demo !== undefined) {
        setIsDemoMode(data.is_demo);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.message || 'Failed to communicate with the python backend. Make sure the FastAPI server is running on port 8000.';
      setTerminalLogs(prev => [...prev, `❌ Error: ${errMsg}`]);
      setErrorText(errMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  // Actions
  const copyToClipboard = () => {
    if (summaryOutput) {
      navigator.clipboard.writeText(summaryOutput);
      alert('Copied summary to clipboard!');
    }
  };

  const downloadText = (format) => {
    if (!summaryOutput) return;
    const element = document.createElement("a");
    const filename = file 
      ? `${file.name.split('.')[0]}_summary.${format}`
      : `${selectedExample.id}_summary.${format}`;
    const fileBlob = new Blob([summaryOutput], {type: 'text/plain'});
    element.href = URL.createObjectURL(fileBlob);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="app-container">
      <header>
        <div className="brand-section">
          <div className="logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <line x1="10" y1="9" x2="8" y2="9"/>
            </svg>
          </div>
          <div>
            <h1 className="brand-name">DocuBrief AI</h1>
            <div className="brand-tagline">Autonomous Summarization Engine</div>
          </div>
        </div>

        {/* API Key configuration moved to backend .env file */}
      </header>

      <main className="main-grid">
        {/* Left Column: Sidebar Settings */}
        <aside className="glass-card">
          <div className="card-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            Agent Parameters
          </div>

          <div className="control-group">
            <label>Target Audience</label>
            <select
              className="select-custom"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value="Senior Managers">Senior Managers (Executive Brief)</option>
              <option value="Technical Leads">Technical Leads (Detailed / Architecture)</option>
              <option value="General Public">General Public (Simplified)</option>
            </select>
          </div>

          <div className="slider-container">
            <div className="slider-header">
              <label>Target Word Count</label>
              <span className="slider-value">Under {maxWords} words</span>
            </div>
            <input
              type="range"
              className="range-input"
              min="50"
              max="800"
              step="25"
              value={maxWords}
              onChange={(e) => setMaxWords(parseInt(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Output Format Style</label>
            <select
              className="select-custom"
              value={formatStyle}
              onChange={(e) => setFormatStyle(e.target.value)}
            >
              <option value="bullet points">Structured Bullet Points</option>
              <option value="paragraphs">Fluid Paragraphs</option>
              <option value="executive brief">Formal Executive Memorandum</option>
            </select>
          </div>

          <div className="control-group">
            <label>Focus Dimensions</label>
            <div className="checkbox-list">
              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={highlightObjectives}
                  onChange={(e) => setHighlightObjectives(e.target.checked)}
                />
                <div className="custom-checkbox"></div>
                Highlight Objectives
              </label>
              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={highlightChallenges}
                  onChange={(e) => setHighlightChallenges(e.target.checked)}
                />
                <div className="custom-checkbox"></div>
                Highlight Challenges
              </label>
              <label className="checkbox-item">
                <input
                  type="checkbox"
                  checked={highlightOutcomes}
                  onChange={(e) => setHighlightOutcomes(e.target.checked)}
                />
                <div className="custom-checkbox"></div>
                Highlight Outcomes
              </label>
            </div>
          </div>

          <div className="control-group">
            <label>Custom Instructions (Optional)</label>
            <textarea
              className="input-custom"
              style={{ minHeight: '80px', resize: 'vertical', fontFamily: 'inherit' }}
              placeholder="e.g. Avoid industry jargon, focus on the financial impacts and costs..."
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
            />
          </div>

          <div className="examples-shelf">
            <label style={{ marginBottom: '0.25rem' }}>Or load a preloaded case:</label>
            <div className="examples-grid">
              {examples.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  className={`example-button ${selectedExample?.id === ex.id ? 'selected' : ''}`}
                  onClick={() => selectExample(ex)}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                  {ex.id === 'case-study' ? 'Case Study' : ex.id === 'tech-report' ? 'Tech Specs' : 'Operations'}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Column: Work Area & Terminal & Results */}
        <section className="workspace-panel">
          {/* File Upload / Selected State */}
          <div
            className={`upload-dropzone ${isDragging ? 'drag-active' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !file && !selectedExample && fileInputRef.current.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              accept=".pdf,.docx,.doc,.txt,.md,.csv"
              onChange={handleFileSelect}
            />

            {!file && !selectedExample ? (
              <>
                <div className="upload-icon">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                </div>
                <div className="upload-title">Drag & Drop Document Here</div>
                <div className="upload-subtitle">Or click to browse from files</div>
                <div className="upload-formats">PDF, DOCX, TXT, MD, CSV</div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
                <div className="file-card">
                  <div className="file-info">
                    <div className="logo-icon" style={{ width: '32px', height: '32px', borderRadius: '8px' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div className="file-details">
                      <span className="file-name">
                        {file ? file.name : selectedExample.filename}
                      </span>
                      <span className="file-size">
                        {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Template File'}
                      </span>
                    </div>
                  </div>
                  <button type="button" className="btn-remove-file" onClick={clearSelection}>
                    ✕
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={executeSummarization}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" style={{animation: 'spin 1s linear infinite', marginRight: '4px'}}>
                        <line x1="12" y1="2" x2="12" y2="6"/>
                        <line x1="12" y1="18" x2="12" y2="22"/>
                        <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
                        <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
                        <line x1="2" y1="12" x2="6" y2="12"/>
                        <line x1="18" y1="12" x2="22" y2="12"/>
                        <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
                        <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
                      </svg>
                      Running Agent...
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3"/>
                      </svg>
                      Summarize Document
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Agent Terminal logs */}
          {(terminalLogs.length > 0) && (
            <div className="agent-monitor-panel">
              <div className="terminal-view">
                <div className="terminal-header">
                  <div className="terminal-dots">
                    <div className="terminal-dot red"></div>
                    <div className="terminal-dot yellow"></div>
                    <div className="terminal-dot green"></div>
                  </div>
                  <span>Agent Execution Monitor</span>
                </div>
                {terminalLogs.map((log, index) => (
                  <div className="terminal-row" key={index}>
                    <span className="terminal-prefix">&gt;</span>
                    <span>{log}</span>
                  </div>
                ))}
                {isProcessing && (
                  <div className="terminal-row">
                    <span className="terminal-prefix">&gt;</span>
                    <span className="terminal-cursor"></span>
                  </div>
                )}
                <div ref={terminalEndRef} />
              </div>
            </div>
          )}

          {/* Output Card */}
          <div className="glass-card output-card" id="summary-section">
            {summaryOutput ? (
              <>
                <div className="output-header">
                  <div className="card-title" style={{ border: 'none', padding: '0', margin: '0' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                      <polyline points="10 9 9 9 8 9"/>
                    </svg>
                    Executive Briefing Summary
                  </div>
                  <div className="output-actions">
                    <button type="button" className="btn-secondary" onClick={copyToClipboard} title="Copy to Clipboard">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                      </svg>
                      Copy
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => downloadText('md')} title="Download as Markdown">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      Markdown
                    </button>
                    <button type="button" className="btn-secondary" onClick={triggerPrint} title="Export / Print to PDF">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="6 9 6 2 18 2 18 9"/>
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                        <rect x="6" y="14" width="12" height="8"/>
                      </svg>
                      PDF / Print
                    </button>
                  </div>
                </div>

                <div className="summary-content">
                  {parseMarkdown(summaryOutput)}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    <circle cx="11" cy="11" r="8"/>
                    <line x1="11" y1="8" x2="11" y2="14"/>
                    <line x1="8" y1="11" x2="14" y2="11"/>
                  </svg>
                </div>
                <div style={{ fontWeight: '600', color: 'white' }}>No Summary Generated Yet</div>
                <div style={{ fontSize: '0.85rem' }}>Select an example or upload a document and run the agent to get started.</div>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer>
        <div>
          <span>DocuBrief AI &copy; 2026</span>
          <span style={{ margin: '0 0.5rem', color: 'var(--text-muted)' }}>|</span>
          <span>Running Llama-3.3-70B on GROQ</span>
        </div>
        <div>
          {!isDemoMode ? (
            <span className="mode-badge groq">GROQ Live Agent</span>
          ) : (
            <span className="mode-badge demo">Agent Simulation Mode</span>
          )}
        </div>
      </footer>

      {/* Print Styling */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
            background: white !important;
            color: black !important;
          }
          #summary-section, #summary-section * {
            visibility: visible;
          }
          #summary-section {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: transparent !important;
          }
          .output-header, .output-actions {
            display: none !important;
          }
          .summary-content h1, .summary-content h2, .summary-content h3 {
            color: black !important;
          }
          .summary-content p, .summary-content li, .summary-content strong {
            color: #111111 !important;
          }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default App;
