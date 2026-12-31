import type { ServiceRequest } from "../types/request";

export default function RequestCard({ item }: { item: ServiceRequest }) {
  const count = item._count.quotes;
  return <article>
    <div className="row"><small>{item.category}</small>
      <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString("en-GB", {
        day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dubai"
      })}</time>
    </div>
    <h3>{item.title}</h3>
    <div className="place"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="3"/>
    </svg>{item.city}</div>
    <div className="row bottom"><b>AED {Number(item.budget).toLocaleString("en-US",{maximumFractionDigits:2})}</b>
      <span>{count} {count === 1 ? "quote" : "quotes"}</span>
    </div>
  </article>;
}
