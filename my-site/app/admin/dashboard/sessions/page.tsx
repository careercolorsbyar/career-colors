
import PendingButton from "../PendingButton";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSession, updateSession } from "../actions";
import { requireAdminPage } from "../requireAdminPage";
import { Suspense } from "react";
import LoadingScreen from "@/app/components/LoadingScreen";
import styles from "../page.module.css";

type SessionRecord = {
  id: string;
  student_id: string;
  session_title: string;
  session_type: string;
  session_date: string;
  start_time: string;
  end_time: string;
  meeting_type: string;
  meeting_link: string | null;
  location: string | null;
  session_notes: string | null;
  status: string;
};

async function SessionsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Only admins with Sessions permission can access this page.
  const { supabase } = await requireAdminPage("sessions");

  const params = await searchParams;

  const filterValue = Array.isArray(params.sessionFilter)
    ? params.sessionFilter[0]
    : params.sessionFilter;

  const filter = ["upcoming", "completed", "cancelled"].includes(
    filterValue || ""
  )
    ? filterValue
    : "all";

  const success = Array.isArray(params.sessionSuccess)
    ? params.sessionSuccess[0]
    : params.sessionSuccess;

  const error = Array.isArray(params.sessionError)
    ? params.sessionError[0]
    : params.sessionError;

  const adminClient = createAdminClient();

  const { data: students } = await adminClient
    .from("students")
    .select("id,full_name")
    .order("created_at", { ascending: false });

  const { data: authenticatedRows, error: readError } = await supabase
    .from("student_sessions")
    .select("*")
    .order("session_date", { ascending: false });

  let sessions = (authenticatedRows || []) as SessionRecord[];
  let loadError = readError;

  if (loadError || sessions.length === 0) {
    const fallback = await adminClient
      .from("student_sessions")
      .select("*")
      .order("session_date", { ascending: false });

    if ((fallback.data || []).length > 0) {
      sessions = fallback.data as SessionRecord[];
      loadError = null;
    }
  }

  const filtered =
    filter === "all"
      ? sessions
      : sessions.filter(
          (session) => session.status.toLowerCase() === filter
        );

  const names = new Map(
    (students || []).map((student) => [
      student.id,
      student.full_name,
    ])
  );

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>Counselling sessions</p>
          <h2>Sessions</h2>
        </div>
      </div>

      {success && (
        <p className={styles.alertSuccess} role="status">
          {success}
        </p>
      )}

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}

      <form className={styles.sessionForm} action={createSession}>
        <h3>Create session</h3>

        <label>
          Student
          <select name="studentId" required>
            <option value="">Choose a student</option>
            {(students || []).map((student) => (
              <option key={student.id} value={student.id}>
                {student.full_name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Session title
          <input name="sessionTitle" required />
        </label>

        <label>
          Session type
          <input name="sessionType" required />
        </label>

        <label>
          Date
          <input name="sessionDate" type="date" required />
        </label>

        <label>
          Start time
          <input name="startTime" type="time" required />
        </label>

        <label>
          End time
          <input name="endTime" type="time" required />
        </label>

        <label>
          Meeting type
          <select name="meetingType" required>
            <option value="">Choose meeting type</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
          </select>
        </label>

        <label>
          Meeting link
          <input name="meetingLink" type="url" />
        </label>

        <label>
          Physical location
          <input name="location" />
        </label>

        <label className={styles.fullField}>
          Session notes
          <textarea name="sessionNotes" rows={4} />
        </label>

        <PendingButton
          label="Create Session →"
          pendingLabel="Creating Session..."
          className={styles.primaryButton}
        />
      </form>

      <div className={styles.filters}>
        {[
          ["all", "All"],
          ["upcoming", "Upcoming"],
          ["completed", "Completed"],
          ["cancelled", "Cancelled"],
        ].map(([value, label]) => (
          <a
            className={filter === value ? styles.filterActive : ""}
            href={`/admin/dashboard/sessions?sessionFilter=${value}`}
            key={value}
          >
            {label}
          </a>
        ))}
      </div>

      {loadError && (
        <p className={styles.alertError}>
          Could not load sessions: {loadError.message}
        </p>
      )}

      <div className={styles.tablePanel}>
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Session</th>
                <th>Date &amp; time</th>
                <th>Meeting</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.empty}>
                    No sessions found.
                  </td>
                </tr>
              ) : (
                filtered.map((session) => (
                  <tr key={session.id}>
                    <td>
                      {names.get(session.student_id) || "Unknown student"}
                    </td>

                    <td>
                      <strong>{session.session_title}</strong>
                      <small>{session.session_type}</small>
                    </td>

                    <td>
                      {session.session_date}
                      <br />
                      {session.start_time}–{session.end_time}
                    </td>

                    <td>
                      {session.meeting_type}

                      {session.meeting_link ? (
                        <>
                          <br />
                          <a
                            href={session.meeting_link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Meeting link
                          </a>
                        </>
                      ) : session.location ? (
                        <>
                          <br />
                          {session.location}
                        </>
                      ) : null}
                    </td>

                    <td>
                      <span className={styles.statusNeutral}>
                        {session.status}
                      </span>
                    </td>

                    <td>
                      <details className={styles.editDetails}>
                        <summary>Edit</summary>

                        <form action={updateSession}>
                          <input
                            type="hidden"
                            name="sessionId"
                            value={session.id}
                          />

                          <label>
                            Student
                            <select
                              name="studentId"
                              defaultValue={session.student_id}
                              required
                            >
                              {(students || []).map((student) => (
                                <option
                                  key={student.id}
                                  value={student.id}
                                >
                                  {student.full_name}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label>
                            Session title
                            <input
                              name="sessionTitle"
                              defaultValue={session.session_title}
                              required
                            />
                          </label>

                          <label>
                            Session type
                            <input
                              name="sessionType"
                              defaultValue={session.session_type}
                              required
                            />
                          </label>

                          <label>
                            Date
                            <input
                              name="sessionDate"
                              type="date"
                              defaultValue={session.session_date}
                              required
                            />
                          </label>

                          <label>
                            Start time
                            <input
                              name="startTime"
                              type="time"
                              defaultValue={session.start_time}
                              required
                            />
                          </label>

                          <label>
                            End time
                            <input
                              name="endTime"
                              type="time"
                              defaultValue={session.end_time}
                              required
                            />
                          </label>

                          <label>
                            Meeting type
                            <select
                              name="meetingType"
                              defaultValue={session.meeting_type}
                              required
                            >
                              <option value="Online">Online</option>
                              <option value="Offline">Offline</option>
                            </select>
                          </label>

                          <label>
                            Meeting link
                            <input
                              name="meetingLink"
                              type="url"
                              defaultValue={session.meeting_link || ""}
                            />
                          </label>

                          <label>
                            Location
                            <input
                              name="location"
                              defaultValue={session.location || ""}
                            />
                          </label>

                          <label className={styles.fullField}>
                            Notes
                            <textarea
                              name="sessionNotes"
                              defaultValue={session.session_notes || ""}
                              rows={3}
                            />
                          </label>

                          <label>
                            Status
                            <select
                              name="status"
                              defaultValue={session.status.toLowerCase()}
                              required
                            >
                              <option value="upcoming">Upcoming</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </label>

                          <PendingButton
                            label="Save Changes"
                            pendingLabel="Saving Changes..."
                            className={styles.primaryButton}
                          />
                        </form>
                      </details>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default function SessionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <SessionsContent searchParams={searchParams} />
    </Suspense>
  );
}
