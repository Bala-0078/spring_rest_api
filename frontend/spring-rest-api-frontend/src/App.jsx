import React, { useEffect, useState } from "react";
import './App.css';

// Styled React frontend (API Explorer) for your Spring ProductController.
// - Assumes a sibling CSS file `src/App.css` is present (created for you).
// - Paste this file into a Vite/CRA React project as src/App.jsx and the CSS into src/App.css.

const ENDPOINTS = [
  { http_method: "GET", path: "/api/products" },
  { http_method: "GET", path: "/api/products/{id}" },
  { http_method: "POST", path: "/api/products" },
  { http_method: "PUT", path: "/api/products/{id}" },
  { http_method: "PATCH", path: "/api/products/{id}" },
  { http_method: "DELETE", path: "/api/products/{id}" },
];

export default function App() {
  const [baseUrl, setBaseUrl] = useState("http://localhost:8080");
  const [endpoints] = useState(ENDPOINTS);
  const [selected, setSelected] = useState(endpoints[0] || null);
  const [pathParams, setPathParams] = useState({});
  const [queryParams, setQueryParams] = useState("");
  const [requestBody, setRequestBody] = useState("{}");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selected) {
      setRequestBody(defaultBodyFor(selected));
      const m = selected.path.match(/\{([a-zA-Z0-9_]+)\}/g);
      if (m) {
        const p = {};
        m.forEach(tok => { p[tok.replace(/[{}]/g,"")] = "" });
        setPathParams(p);
      } else {
        setPathParams({});
      }
      setQueryParams("");
      setResponse(null);
      setError(null);
    }
  }, [selected]);

  function defaultBodyFor(ep) {
    if (!ep) return "{}";
    if (["POST","PUT","PATCH"].includes(ep.http_method)) {
      return `{
  "name": "Sample Product",
  "description": "Short description",
  "price": 9.99,
  "available": true
}`;
    }
    return "{}";
  }

  function buildPathWithParams(path) {
    let out = path;
    Object.entries(pathParams).forEach(([k,v]) => {
      out = out.replace(new RegExp(`\{${k}\}`, 'g'), encodeURIComponent(v || ''));
    });
    return out;
  }

  function buildUrl() {
    if (!selected) return baseUrl;
    const p = buildPathWithParams(selected.path);
    const qp = queryParams ? (queryParams.startsWith('?') ? queryParams : `?${queryParams}`) : '';
    return `${baseUrl.replace(/\/$/, '')}${p.startsWith('/') ? '' : '/'}${p}${qp}`;
  }

  async function callEndpoint() {
    setLoading(true);
    setError(null);
    setResponse(null);
    const url = buildUrl();
    const method = selected.http_method || 'GET';
    let options = { method, headers: {} };
    if (method !== 'GET' && method !== 'DELETE') {
      try {
        const parsed = JSON.parse(requestBody);
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(parsed);
      } catch (e) {
        options.body = requestBody;
      }
    }
    try {
      const res = await fetch(url, options);
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch(e) { data = text }
      setResponse({ status: res.status, ok: res.ok, data });
    } catch (e) {
      setError(e.toString());
    } finally {
      setLoading(false);
    }
  }

  function renderResponse() {
    if (loading) return <div className="p-4">Loading…</div>;
    if (error) return <div className="p-4 text-red-600">Error: {error}</div>;
    if (!response) return <div className="p-4 text-muted">No response yet — click <strong>Send</strong>.</div>;
    return (
      <div className="p-4">
        <div className="mb-2">Status: <span className={`badge ${response.ok ? 'badge-ok' : 'badge-bad'}`}>{response.status}</span></div>
        <pre className="response-box">{typeof response.data === 'string' ? response.data : JSON.stringify(response.data, null, 2)}</pre>
      </div>
    );
  }

  return (
    <div className="app-root">
      <header className="topbar">
        <div className="container">
          <h1 className="title">Product API Explorer</h1>
          <div className="subtitle">Interact with <code>/api/products</code> — set base URL, edit body, send requests</div>
        </div>
      </header>

      <main className="container layout">
        <aside className="sidebar">
          <label className="label">Base URL</label>
          <input className="input" value={baseUrl} onChange={e=>setBaseUrl(e.target.value)} />

          <div className="section">
            <div className="section-title">Endpoints</div>
            <div className="endpoint-list">
              {endpoints.map((ep, idx) => (
                <button key={idx} onClick={()=>setSelected(ep)} className={`endpoint ${selected===ep ? 'endpoint-active' : ''}`}>
                  <span className={`method ${methodColor(ep.http_method)}`}>{ep.http_method}</span>
                  <span className="path">{ep.path}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="section small muted">
            <div>Tip: For dev, run backend at <code>http://localhost:8080</code> and enable CORS.</div>
          </div>
        </aside>

        <section className="main">
          <div className="main-top">
            <div>
              <h2 className="endpoint-title">{selected ? `${selected.http_method} ${selected.path}` : 'Select an endpoint'}</h2>
              <div className="full-url">{buildUrl()}</div>
            </div>
            <div>
              <button className="btn btn-primary" onClick={callEndpoint} disabled={!selected || loading}>{loading ? 'Sending…' : 'Send'}</button>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 className="card-title">Parameters & Body</h3>

              <div className="sub">Path parameters</div>
              {Object.keys(pathParams).length===0 ? <div className="muted">None</div> : (
                <div>
                  {Object.entries(pathParams).map(([k,v]) => (
                    <div key={k} className="param-row">
                      <label className="param-label">{k}</label>
                      <input className="input" value={v} onChange={e=>setPathParams(prev=>({...prev,[k]:e.target.value}))} />
                    </div>
                  ))}
                </div>
              )}

              <div className="sub">Query string</div>
              <input className="input" placeholder="e.g. page=0&size=10" value={queryParams} onChange={e=>setQueryParams(e.target.value)} />

              <div className="sub">Request body</div>
              <textarea className="textarea" rows={8} value={requestBody} onChange={e=>setRequestBody(e.target.value)} />
            </div>

            <div className="card">
              <h3 className="card-title">Response</h3>
              {renderResponse()}
            </div>
          </div>

          <div className="card mt">
            <h3 className="card-title">Response Preview</h3>
            <ResponsePreview response={response} />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container muted">Built for your Spring app — try create/update/delete on /api/products</div>
      </footer>
    </div>
  );
}

function methodColor(method) {
  switch((method||'').toUpperCase()){
    case 'GET': return 'm-get';
    case 'POST': return 'm-post';
    case 'PUT': return 'm-put';
    case 'PATCH': return 'm-patch';
    case 'DELETE': return 'm-delete';
    default: return 'm-other';
  }
}

function ResponsePreview({ response }) {
  if (!response || !response.data) return <div className="muted p-3">No JSON to preview.</div>;
  const data = response.data;
  if (Array.isArray(data)) {
    const keys = Array.from(new Set(data.flatMap(d => Object.keys(d || {}))));
    return (
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>{keys.map(k=> <th key={k}>{k}</th>)}</tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>{keys.map(k=> <td key={k}>{String(row?.[k] ?? '')}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return (
    <pre className="response-box">{typeof data === 'string' ? data : JSON.stringify(data, null, 2)}</pre>
  )
}
