import PendingButton from "./PendingButton";
import { deleteReport, replaceReport, uploadReport } from "./reports-actions";
import styles from "./reports.module.css";

export type AdminReport = {
  id: string;
  student_id: string;
  title: string;
  description: string | null;
  storage_path: string;
  file_name: string;
  file_type: string;
  file_size: number;
  created_at: string;
};

export default function ReportsSection({
  students,
  reports,
  error,
  success,
  loadError,
}: {
  students: { id: string; full_name: string }[];
  reports: AdminReport[];
  error?: string;
  success?: string;
  loadError?: string;
}) {
  const studentNames = new Map(students.map((student) => [student.id, student.full_name]));

  return (
    <section id="reports" className={styles.section}>
      <div className={styles.heading}>
        <div>
          <p className={styles.kicker}>Student documents</p>
          <h2>Reports</h2>
        </div>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {success && <p className={styles.success} role="status">{success}</p>}
      {loadError && <p className={styles.error} role="alert">Reports could not be loaded: {loadError}</p>}

      <form action={uploadReport} className={styles.uploadForm}>
        <h3>Upload report</h3>
        <label>Student
          <select name="studentId" required>
            <option value="">Choose a student</option>
            {students.map((student) => <option key={student.id} value={student.id}>{student.full_name}</option>)}
          </select>
        </label>
        <label>Report title<input name="title" required /></label>
        <label>Description<textarea name="description" rows={3} /></label>
        <label>PDF file<input name="reportFile" type="file" accept="application/pdf,.pdf" required /></label>
        <PendingButton label="Upload PDF" pendingLabel="Uploading..." />
      </form>

      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr><th>Report</th><th>Student</th><th>Uploaded</th><th>File</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {reports.length === 0 ? (
              <tr><td colSpan={5} className={styles.empty}>No reports uploaded.</td></tr>
            ) : reports.map((report) => (
              <tr key={report.id}>
                <td><strong>{report.title}</strong>{report.description && <small>{report.description}</small>}</td>
                <td>{studentNames.get(report.student_id) || "Unknown student"}</td>
                <td>{new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(report.created_at))}</td>
                <td><strong>{report.file_name}</strong><small>{formatFileSize(report.file_size)}</small></td>
                <td>
                  <details className={styles.actions}>
                    <summary>Manage</summary>
                    <a href={`/admin/dashboard/reports/${report.id}`} target="_blank" rel="noreferrer">View PDF</a>
                    <form action={replaceReport}>
                      <input type="hidden" name="reportId" value={report.id} />
                      <label>Replacement PDF<input name="reportFile" type="file" accept="application/pdf,.pdf" required /></label>
                      <PendingButton label="Replace" pendingLabel="Replacing..." />
                    </form>
                    <form action={deleteReport}>
                      <input type="hidden" name="reportId" value={report.id} />
                      <PendingButton
  label="Delete"
  pendingLabel="Deleting..."
  className={styles.deleteButton}
/>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatFileSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) return "0 KB";
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}
