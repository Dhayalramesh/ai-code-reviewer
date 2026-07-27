'use client';

import { useState, useEffect } from 'react';

interface ReviewResult {
  summary: string;
  suggestions: string[];
  bugs: string[];
  security_issues: string[];
  improvements: string[];
}

interface HistoryItem {
  id: number;
  language: string;
  summary: string;
  created_at: string;
  code_preview: string;
}

export default function Home() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const languages = [
    'python', 'javascript', 'typescript', 'java', 
    'c++', 'go', 'rust', 'csharp', 'ruby', 'php'
  ];

  // Check backend health
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch('http://localhost:8000/health');
        if (response.ok) {
          setBackendStatus('online');
        } else {
          setBackendStatus('offline');
        }
      } catch {
        setBackendStatus('offline');
      }
    };
    checkBackend();
    fetchHistory();
  }, []);

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError('Please paste some code to analyze.');
      return;
    }

    if (backendStatus === 'offline') {
      setError('❌ Backend is not running. Please start the backend server first.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to analyze code');
      }

      const data = await response.json();
      if (data.success) {
        setResult(data.data);
        setSelectedId(data.id);
        await fetchHistory();
      } else {
        throw new Error('Analysis failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:8000/history');
      if (!response.ok) throw new Error('Failed to fetch history');
      const data = await response.json();
      setHistory(data.analyses || []);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  const fetchFullAnalysis = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/analysis/${id}`);
      if (!response.ok) throw new Error('Failed to fetch analysis');
      const data = await response.json();
      setResult({
        summary: data.summary || '',
        suggestions: data.suggestions || [],
        bugs: data.bugs || [],
        security_issues: data.security_issues || [],
        improvements: data.improvements || []
      });
      setSelectedId(id);
      setCode(data.code || '');
      setLanguage(data.language || 'python');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Error fetching analysis:', err);
    }
  };

  // Sample code snippets for quick testing
  const sampleCode = {
    python: `def fibonacci(n):
    if n <= 0:
        return []
    elif n == 1:
        return [0]
    elif n == 2:
        return [0, 1]
    
    fib = [0, 1]
    for i in range(2, n):
        fib.append(fib[i-1] + fib[i-2])
    return fib

def main():
    n = 10
    result = fibonacci(n)
    print(f"First {n} Fibonacci numbers: {result}")

if __name__ == "__main__":
    main()`,
    
    javascript: `function fibonacci(n) {
    if (n <= 0) return [];
    if (n === 1) return [0];
    if (n === 2) return [0, 1];
    
    const fib = [0, 1];
    for (let i = 2; i < n; i++) {
        fib.push(fib[i-1] + fib[i-2]);
    }
    return fib;
}

function main() {
    const n = 10;
    const result = fibonacci(n);
    console.log(\`First \${n} Fibonacci numbers:\`, result);
}

main();`
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              🤖 AI Code Reviewer
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              Powered by Google Gemini AI — Get intelligent code reviews
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${
                backendStatus === 'online' ? 'bg-green-400' : 
                backendStatus === 'offline' ? 'bg-red-400' : 'bg-yellow-400'
              }`}></span>
              {backendStatus === 'online' ? 'Backend Online' : 
               backendStatus === 'offline' ? 'Backend Offline' : 'Checking...'}
            </span>
            <a
              href="https://github.com/yourusername/ai-code-reviewer"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
        </header>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/50 border border-red-700 rounded-lg p-4 mb-6 animate-fadeIn">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Backend Offline Warning */}
        {backendStatus === 'offline' && (
          <div className="bg-yellow-900/50 border border-yellow-700 rounded-lg p-4 mb-6 animate-fadeIn">
            <p className="text-yellow-300">
              ⚠️ Backend is not running. Please start the backend server with: 
              <code className="bg-gray-800 px-2 py-1 rounded mx-2 text-sm">cd backend && uvicorn main:app --reload</code>
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Input Area */}
          <div className="lg:col-span-2 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Programming Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-300">Code</label>
                <button
                  onClick={() => setCode(sampleCode[language as keyof typeof sampleCode] || '')}
                  className="text-xs text-blue-400 hover:text-blue-300 transition"
                >
                  📋 Load Sample Code
                </button>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={`Paste your ${language} code here...`}
                className="w-full h-80 p-4 rounded-lg bg-gray-800 border border-gray-700 font-mono text-sm text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                spellCheck={false}
              />
              <div className="text-right text-xs text-gray-600 mt-1">
                {code.length} characters
              </div>
            </div>

            <button
              onClick={analyzeCode}
              disabled={loading || !code.trim() || backendStatus === 'offline'}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition duration-200 text-white"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing with Gemini...
                </span>
              ) : (
                '🔍 Review Code'
              )}
            </button>

            {selectedId && (
              <p className="text-xs text-gray-500 text-center">
                Analysis ID: #{selectedId} — Saved to history
              </p>
            )}
          </div>

          {/* History Sidebar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-300">📋 History</h2>
              <button
                onClick={fetchHistory}
                className="text-xs text-blue-400 hover:text-blue-300 transition"
              >
                🔄 Refresh
              </button>
            </div>
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  <p>No analyses yet</p>
                  <p className="text-xs mt-1">Paste code above to get started</p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => fetchFullAnalysis(item.id)}
                    className={`p-3 rounded-lg border transition cursor-pointer ${
                      selectedId === item.id
                        ? 'bg-blue-900/30 border-blue-600'
                        : 'bg-gray-800 border-gray-700 hover:bg-gray-750 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-gray-400">{item.language}</span>
                      <span className="text-xs text-gray-600">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300 truncate mt-1">{item.summary || 'No summary'}</p>
                    <p className="text-xs text-gray-600 mt-1 font-mono truncate">
                      {item.code_preview}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="mt-8 space-y-4 animate-fadeIn">
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-2xl font-semibold text-green-400">✅ Review Results</h2>
              <span className="text-xs text-gray-500">#{selectedId}</span>
            </div>

            {/* Summary */}
            <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
              <h3 className="font-semibold text-blue-300 flex items-center gap-2">
                <span>📝</span> Summary
              </h3>
              <p className="text-gray-300 mt-1 leading-relaxed">{result.summary || 'No summary available'}</p>
            </div>

            {/* Bugs */}
            {result.bugs && result.bugs.length > 0 && (
              <div className="p-4 bg-red-900/30 rounded-lg border border-red-700">
                <h3 className="font-semibold text-red-400 flex items-center gap-2">
                  <span>🐛</span> Bugs ({result.bugs.length})
                </h3>
                <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                  {result.bugs.map((bug, i) => (
                    <li key={i} className="text-sm leading-relaxed">{bug}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Security Issues */}
            {result.security_issues && result.security_issues.length > 0 && (
              <div className="p-4 bg-yellow-900/30 rounded-lg border border-yellow-700">
                <h3 className="font-semibold text-yellow-400 flex items-center gap-2">
                  <span>🔒</span> Security Issues ({result.security_issues.length})
                </h3>
                <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                  {result.security_issues.map((issue, i) => (
                    <li key={i} className="text-sm leading-relaxed">{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {result.suggestions && result.suggestions.length > 0 && (
              <div className="p-4 bg-blue-900/30 rounded-lg border border-blue-700">
                <h3 className="font-semibold text-blue-400 flex items-center gap-2">
                  <span>💡</span> Suggestions ({result.suggestions.length})
                </h3>
                <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                  {result.suggestions.map((suggestion, i) => (
                    <li key={i} className="text-sm leading-relaxed">{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Improvements */}
            {result.improvements && result.improvements.length > 0 && (
              <div className="p-4 bg-purple-900/30 rounded-lg border border-purple-700">
                <h3 className="font-semibold text-purple-400 flex items-center gap-2">
                  <span>🚀</span> Improvements ({result.improvements.length})
                </h3>
                <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                  {result.improvements.map((improvement, i) => (
                    <li key={i} className="text-sm leading-relaxed">{improvement}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #374151;
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4B5563;
        }
      `}</style>
    </div>
  );
}