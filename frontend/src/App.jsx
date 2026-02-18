import { useState } from 'react'
import axios from 'axios'

const API_KEY = 'secret-key-123' // In a real app, this would be more secure

function App() {
    const [file, setFile] = useState(null)
    const [businessContext, setBusinessContext] = useState('')
    const [loading, setLoading] = useState(false)
    const [results, setResults] = useState(null)
    const [status, setStatus] = useState('')

    const handleUpload = async () => {
        if (!file) return
        setLoading(true)
        setStatus('Uploading and processing leads...')

        const formData = new FormData()
        formData.append('leads', file)

        try {
            const response = await axios.post('/api/upload-leads', formData, {
                headers: { 'x-api-key': API_KEY, 'Content-Type': 'multipart/form-data' }
            })
            setStatus(`Success! Processed ${response.data.count} leads.`)
        } catch (error) {
            setStatus('Upload failed: ' + error.response?.data?.error || error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleGenerate = async () => {
        if (!businessContext) return
        setLoading(true)
        setStatus('Running Multi-Agent Pipeline...')
        setResults(null)

        try {
            const response = await axios.post('/api/generate-outreach', {
                business_context: businessContext
            }, {
                headers: { 'x-api-key': API_KEY }
            })
            setResults(response.data)
            setStatus('Outreach generated successfully!')
        } catch (error) {
            setStatus('Generation failed: ' + error.response?.data?.error || error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <header>
                <h1>Intelligent Outreach</h1>
                <p className="subtitle">Multi-Agent Lead Extraction & Personalized Engagement</p>
            </header>

            <main>
                <div className="glass-card">
                    <div className="form-group">
                        <label>1. Upload Leads (PDF / Excel / CSV)</label>
                        <input type="file" accept=".pdf,.xlsx,.xls,.csv" onChange={(e) => setFile(e.target.files[0])} />
                        <button onClick={handleUpload} disabled={loading || !file} style={{ marginTop: '1rem' }}>
                            Process Leads
                        </button>
                    </div>

                    <div className="form-group" style={{ marginTop: '2rem' }}>
                        <label>2. Business Objective</label>
                        <textarea
                            rows="4"
                            placeholder="e.g., CTO in California. Selling our B2B software solution."
                            value={businessContext}
                            onChange={(e) => setBusinessContext(e.target.value)}
                        />
                        <button onClick={handleGenerate} disabled={loading || !businessContext} style={{ marginTop: '1rem' }}>
                            Generate Outreach
                        </button>
                    </div>

                    {status && <p style={{ textAlign: 'center', color: results ? '#10b981' : '#60a5fa' }}>{status}</p>}
                </div>

                {results && (
                    <div className="results">
                        <div className="glass-card">
                            <h3>Strategy Overview</h3>
                            <p><strong>Platform:</strong> <span className="tag">{results.platform}</span></p>
                            <p><strong>Reasoning:</strong> {results.platform_explanation}</p>
                            <p><strong>ICP Logic:</strong> {results.icp_reasoning}</p>
                        </div>

                        {results.messages.map((msg, idx) => (
                            <div key={idx} className="lead-card">
                                <div className="lead-header">
                                    <strong>{msg.name}</strong>
                                    <span className="tag">{msg.platform}</span>
                                </div>
                                <div className="message-box">
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </>
    )
}

export default App
