
import { Suspense } from "react";
import { connection } from "next/server";
import { submitAppointment } from "./actions";

async function AppointmentContent({
  searchParams,
}: {
  searchParams: Promise<{ requested?: string }>;
}) {
  await connection();

  const params = await searchParams;

  return (
    <main className="max-w-xl mx-auto p-8">
      <h1 className="text-3xl font-bold">
        Book an Appointment
      </h1>

      <p className="my-4">
        Submit your preferred appointment details.
        Our team will contact you to confirm.
      </p>

      {params.requested === "1" && (
        <p className="text-green-700 mb-4">
          Your appointment request was submitted successfully!
        </p>
      )}

      <form action={submitAppointment} className="space-y-4">
        <input
          name="full_name"
          required
          placeholder="Full name"
          className="border p-3 w-full"
        />

        <input
          name="email"
          type="email"
          required
          placeholder="Email address"
          className="border p-3 w-full"
        />

        <input
          name="phone"
          type="tel"
          placeholder="Phone number"
          className="border p-3 w-full"
        />

        <select
          name="service_name"
          required
          className="border p-3 w-full"
        >
          <option value="">Choose a service</option>
          <option value="Career counselling">
            Career counselling
          </option>
          <option value="Academic guidance">
            Academic guidance
          </option>
        </select>

        <input
          name="starts_at"
          type="datetime-local"
          required
          className="border p-3 w-full"
        />

        <button
          type="submit"
          className="bg-black text-white p-3 w-full"
        >
          Request Appointment
        </button>
      </form>
    </main>
  );
}

export default function BookAppointment({
  searchParams,
}: {
  searchParams: Promise<{ requested?: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading appointment form...</p>}>
      <AppointmentContent searchParams={searchParams} />
    </Suspense>
  );
}

