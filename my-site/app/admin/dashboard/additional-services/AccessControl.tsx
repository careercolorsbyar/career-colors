"use client";

import { useActionState } from "react";
import dashboardStyles from "../page.module.css";
import styles from "./page.module.css";
import { updateAdditionalServiceAccess } from "./actions";

type Props = {
  studentId: string;
  serviceId: string;
  initiallyGranted: boolean;
  serviceName: string;
};

type ActionState = {
  isGranted: boolean;
  error?: string;
};

export default function AccessControl({
  studentId,
  serviceId,
  initiallyGranted,
  serviceName,
}: Props) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    async (
      previous: ActionState,
      formData: FormData
    ) => {
      const result = await updateAdditionalServiceAccess(formData);
      if (!result.ok) {
        return { isGranted: previous.isGranted, error: result.error };
      }
      return { isGranted: result.isGranted };
    },
    { isGranted: initiallyGranted }
  );

  return (
    <div className={styles.accessRow}>
      <div>
        <strong>{serviceName}</strong>
        <span
          className={`${styles.status} ${
            state.isGranted ? styles.statusGranted : styles.statusRevoked
          }`}
        >
          {state.isGranted ? "Currently Granted" : "Currently Revoked"}
        </span>
      </div>
      {state.error && <p role="alert">{state.error}</p>}
      <form action={formAction}>
        <input type="hidden" name="studentId" value={studentId} />
        <input type="hidden" name="serviceId" value={serviceId} />
        <input
          type="hidden"
          name="accessAction"
          value={state.isGranted ? "revoke" : "grant"}
        />
        <button
          type="submit"
          className={
            state.isGranted
              ? dashboardStyles.dangerButton
              : dashboardStyles.addButton
          }
          disabled={pending}
        >
          {pending
            ? "Updating..."
            : state.isGranted
              ? "Revoke Access"
              : "Grant Access"}
        </button>
      </form>
    </div>
  );
}
