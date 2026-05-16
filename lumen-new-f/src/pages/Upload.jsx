import { useRef, useState } from 'react'
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react'
import { uploadCSV } from '../lib/api.js'
import { useFinance } from '../context/FinanceContext'

export default function Upload() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [drag, setDrag] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const { setFinanceData } = useFinance()

  const pick = (f) => {
    setError(''); setResult(null)
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a .csv file.')
      return
    }
    setFile(f)
  }

  const onDrop = (e) => {
    e.preventDefault(); setDrag(false)
    pick(e.dataTransfer.files?.[0])
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await uploadCSV(file)
      setResult(data)
      setFinanceData(data)  
    } catch (err) {
      setError(err.message || 'Upload failed. Make sure the FastAPI backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold">Upload statement</h1>
        <p className="text-sm text-muted mt-1">Drop a CSV export from your bank to analyze it.</p>
      </div>

      <div className="card">
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
            drag ? 'border-brand bg-brand/5' : 'border-border hover:border-brand/60'
          }`}
        >
          <div className="w-12 h-12 mx-auto rounded-2xl bg-brand/15 border border-brand/30 flex items-center justify-center">
            <UploadCloud size={22} className="text-brand-soft" />
          </div>
          <div className="mt-4 text-sm">
            <span className="text-text font-medium">Click to upload</span>{' '}
            <span className="text-muted">or drag and drop</span>
          </div>
          <div className="text-xs text-muted mt-1">CSV files only</div>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </div>

        {file && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-panel2 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <FileText size={18} className="text-brand-soft shrink-0" />
              <div className="min-w-0">
                <div className="text-sm truncate">{file.name}</div>
                <div className="text-xs text-muted">{(file.size / 1024).toFixed(1)} KB</div>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null) }}
              className="text-muted hover:text-text"
              aria-label="Remove file"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && <div className="mt-4 text-sm text-danger">{error}</div>}

        <div className="mt-5 flex items-center gap-3">
          <button onClick={analyze} disabled={!file || loading} className="btn-primary">
            {loading ? 'Analyzing…' : 'Analyze'}
          </button>
        </div>

        {result && (
          <div className="mt-5 rounded-xl border border-border bg-panel2 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 size={16} className="text-success" /> Analysis complete
            </div>
            <pre className="mt-3 text-xs text-muted overflow-x-auto">{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  )
}
