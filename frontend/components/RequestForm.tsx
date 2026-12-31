import { useState, type FormEvent } from "react";
import { endpoint } from "../types/request";

export default function RequestForm({ categories, onSaved }: {
  categories: string[]; onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(Array.from(new FormData(form), ([key, value]) =>
      [key, String(value).trim()]));
    for (const key of ["title", "category", "city"]) {
      if (!values[key]) return setError("Please enter a " + key + ".");
    }
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(values.budget) || Number(values.budget) <= 0) {
      return setError("Enter a budget from AED 0.01 to 99,999,999.99 with up to two decimal places.");
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        return setError(data?.error || "Could not post your request. Please try again.");
      }
      form.reset();
      onSaved();
    } catch {
      setError("Connection failed. Check your network and try again.");
    } finally {
      setBusy(false);
    }
  }
  const services = ["Plumbing", "Electrical", "Cleaning", "Painting", "AC repair", "Moving"];
  const options = [...new Map([...categories, ...services].map(c => [c.toLowerCase(), c])).values()];
  return <form onSubmit={submit} onChange={() => setError("")} noValidate>
    <h2>New request</h2>
    <label>Request title<input required name="title" maxLength={150} placeholder="e.g. Repair a leaking tap"/></label>
    <label>Category
      <select required name="category" defaultValue="">
        <option value="" disabled>Choose a category</option>
        {options.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
    <label>Budget (AED)<input required name="budget" inputMode="decimal" placeholder="e.g. 500"/></label>
    <label>City<input required name="city" maxLength={150} placeholder="e.g. Dubai"/></label>
    {error && <p role="alert">{error}</p>}
    <button disabled={busy}>{busy ? "Posting…" : "Post request"}<span aria-hidden="true">→</span></button>
  </form>;
}
