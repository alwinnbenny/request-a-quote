"use client";

import { useEffect, useState } from "react";
import RequestForm from "../components/RequestForm";
import RequestCard from "../components/RequestCard";
import { endpoint, type ServiceRequest } from "../types/request";

export default function Page() {
  const [categories, setCategories] = useState<string[]>([]);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);
  const [saved, setSaved] = useState(false);
  const [items, setItems] = useState<ServiceRequest[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ summary: "true", page: String(page), limit: "10" });
    if (filter) query.set("category", filter);
    setStatus("loading");
    async function load() {
      try {
        const [rows, options] = await Promise.all([endpoint + "?" + query, endpoint + "/categories"].map(async url => {
          const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
          if (!response.ok) throw new Error();
          return response.json();
        }));
        if (controller.signal.aborted) return;
        setCategories(options);
        setItems(rows);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [filter, page, revision]);

  return <div className="grid">
    <RequestForm categories={categories} onSaved={() => {
      setFilter(""); setPage(1); setSaved(true); refresh(n => n + 1);
    }}/>
    <section>
      <div className="row toolbar">
        <h2>Recent requests</h2>
        <select aria-label="Filter by category" value={filter} onChange={e => {
          setFilter(e.target.value); setPage(1); setSaved(false);
        }}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      {saved && <p role="status">Request posted successfully.</p>}
      {status === "loading" ? <p role="status">Loading requests…</p> :
        status === "error" ? <div className="empty"><p role="alert">Unable to load requests. Check the API connection.</p>
          <button onClick={() => refresh(n => n + 1)}>Try again</button></div> :
        <>
          {items.length ? items.map(item => <RequestCard key={item.id} item={item}/>) :
            <div className="empty">
              <svg viewBox="0 0 160 130" width="150" aria-hidden="true">
                <circle cx="80" cy="64" r="60" fill="#e1f5ed"/>
                <g stroke="#116c5e" strokeWidth="3" strokeLinejoin="round">
                  <rect x="51" y="20" width="65" height="82" rx="7" fill="#9ad9c7" transform="rotate(13 84 61)"/>
                  <rect x="43" y="22" width="66" height="82" rx="7" fill="white" transform="rotate(-8 76 63)"/>
                  <path d="M58 47l31-4M60 59l33-5M62 71l19-3" strokeLinecap="round"/>
                  <circle cx="106" cy="88" r="21" fill="#087868"/>
                  <path d="M96 88h20m-10-10v20" stroke="white"/>
                  <path d="M18 37h14m-7-7v14m108 12h12m-6-6v12"/>
                </g>
              </svg>
              <h3>{page > 1 ? "No more requests" : filter ? "No matching requests" : "No requests yet"}</h3>
              <p>{page > 1 ? "Return to the previous page." : filter ? "Try another category." : "Post your first request to see it here."}</p>
            </div>}
          {(page > 1 || items.length === 10) && <nav>
            <button disabled={page === 1} onClick={() => {setPage(page - 1); setSaved(false)}}>Previous</button>
            Page {page}
            <button disabled={items.length < 10} onClick={() => {setPage(page + 1); setSaved(false)}}>Next</button>
          </nav>}
        </>}
    </section>
  </div>;
}
