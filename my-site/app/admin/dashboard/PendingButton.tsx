
"use client";

import { useFormStatus } from "react-dom";
import LoadingScreen from "../../components/LoadingScreen";

type PendingButtonProps = {
  label: string;
  pendingLabel: string;
  className?: string;
};

export default function PendingButton({
  label,
  pendingLabel,
  className,
}: PendingButtonProps) {
  const { pending } = useFormStatus();

  return (
    <>
      <button
        type="submit"
        className={className}
        disabled={pending}
        aria-disabled={pending}
      >
        {pending ? pendingLabel : label}
      </button>
      {pending && <LoadingScreen fullScreen />}
    </>
  );
}
