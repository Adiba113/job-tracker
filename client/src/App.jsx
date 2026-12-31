import { useEffect, useState } from "react";

function App() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ company: "", position: "", status: "Applied" });
  const [filter, setFilter] = useState("All");

  function loadJobs() {
    fetch("/api/jobs")
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((data) => setJobs(data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not save job: ${res.status}`);
        return res.json();
      })
      .then(() => {
        setForm({ company: "", position: "", status: "Applied" });
        loadJobs();
      })
      .catch((err) => setError(err.message));
  }

  function handleDelete(id) {
    fetch(`/api/jobs/${id}`, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not delete job: ${res.status}`);
        loadJobs();
      })
      .catch((err) => setError(err.message));
  }

  function handleStatusChange(id, status) {
    fetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not update job: ${res.status}`);
        loadJobs();
      })
      .catch((err) => setError(err.message));
  }

  // Jobs to show, based on the filter. "All" shows everything.
  const visibleJobs =
    filter === "All" ? jobs : jobs.filter((job) => job.status === filter);

  if (error) return <p>Error: {error}</p>;

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Job Applications</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="company"
          placeholder="Company"
          value={form.company}
          onChange={handleChange}
          required
        />{" "}
        <input
          name="position"
          placeholder="Position"
          value={form.position}
          onChange={handleChange}
          required
        />{" "}
        <select name="status" value={form.status} onChange={handleChange}>
          <option>Applied</option>
          <option>Interview</option>
          <option>Offer</option>
          <option>Rejected</option>
        </select>{" "}
        <button type="submit">Add Job</button>
      </form>

      <p>
        Show:{" "}
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          <option>Applied</option>
          <option>Interview</option>
          <option>Offer</option>
          <option>Rejected</option>
        </select>
      </p>

      {visibleJobs.length === 0 ? (
        <p>No jobs to show.</p>
      ) : (
        <ul>
          {visibleJobs.map((job) => (
            <li key={job._id}>
              <strong>{job.company}</strong> – {job.position}{" "}
              <select
                value={job.status}
                onChange={(e) => handleStatusChange(job._id, e.target.value)}
              >
                <option>Applied</option>
                <option>Interview</option>
                <option>Offer</option>
                <option>Rejected</option>
              </select>{" "}
              <button onClick={() => handleDelete(job._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;