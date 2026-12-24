
"use client";

import Link from "next/link";
import {
  ChangeEvent,
  FormEvent,
  useState,
  Suspense,
} from "react";
import { useSearchParams } from "next/navigation";
import LoadingScreen from "../components/LoadingScreen";
import styles from "./page.module.css";

type Package = {
  id: string;
  name: string;
  original_price: number;
  discount_percentage: number;
  final_price: number;
  is_active: boolean;
};

type RegistrationValues = {
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  dateOfBirth: string;
  educationLevel: string;
  institution: string;
  city: string;
  state: string;
  guardianName: string;
  relationship: string;
  guardianPhone: string;
  guardianEmail: string;
  minorConsent: boolean;
};

const initialValues: RegistrationValues = {
  studentName: "",
  studentEmail: "",
  studentPhone: "",
  dateOfBirth: "",
  educationLevel: "",
  institution: "",
  city: "",
  state: "",
  guardianName: "",
  relationship: "",
  guardianPhone: "",
  guardianEmail: "",
  minorConsent: false,
};

function RegisterForm({ packages }: { packages: Package[] }) {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("package");

  const packageRecord = packages.find(
    (plan) => plan.id === packageId && plan.is_active
  );

  const selectedPackage = packageRecord
    ? {
        id: packageRecord.id,
        name: packageRecord.name,
        originalPrice:
          packageRecord.discount_percentage > 0
            ? `₹${packageRecord.original_price.toLocaleString("en-IN")}`
            : null,
        finalPrice: `₹${packageRecord.final_price.toLocaleString("en-IN")}`,
        discount:
          packageRecord.discount_percentage > 0
            ? `${packageRecord.discount_percentage}% OFF`
            : null,
      }
    : null;

  const [step, setStep] = useState(1);
  const [values, setValues] = useState<RegistrationValues>(initialValues);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  if (!selectedPackage) {
    return (
      <main className={styles.invalidPage}>
        <section className={styles.invalidCard}>
          <p className={styles.kicker}>Registration</p>
          <h1>Choose a package to continue</h1>
          <p>
            The package link is missing or invalid. Please select an
            available plan first.
          </p>
          <Link className={styles.primaryButton} href="/pricing">
            Back to pricing →
          </Link>
        </section>
      </main>
    );
  }

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleConsentChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setValues((current) => ({
      ...current,
      minorConsent: event.target.checked,
    }));
  };

  const handleRegistrationSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          packageId: selectedPackage.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed.");
      }

      setRegistrationComplete(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const continueFromStep = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }

    setStep((current) => Math.min(3, current + 1));
  };

  return (
    <main className={styles.registerPage}>
      <section className={styles.sidePanel}>
        <div className={styles.brandMark}>CC</div>
        <p className={styles.kicker}>Student registration</p>
        <h1>Start shaping a meaningful future.</h1>
        <p>
          Complete the three short steps below to begin your Career
          Colours journey.
        </p>

        <div className={styles.selectedPlan}>
          <span>Selected plan</span>
          <strong>{selectedPackage.name}</strong>
          <b>{selectedPackage.finalPrice}</b>
        </div>
      </section>

      <section className={styles.formPanel}>
        <div className={styles.formShell}>
          <div className={styles.progressHeader}>
            <span>Step {step} of 3</span>
            <strong>
              {step === 1
                ? "Student details"
                : step === 2
                ? "Guardian details"
                : "Package summary"}
            </strong>
          </div>

          <div
            className={styles.progressTrack}
            aria-label={`Registration step ${step} of 3`}
          >
            {[1, 2, 3].map((number) => (
              <span
                className={
                  number <= step ? styles.progressActive : ""
                }
                key={number}
              >
                {number}
              </span>
            ))}
          </div>

          {step === 1 && (
            <form
              className={styles.form}
              onSubmit={continueFromStep}
            >
              <div className={styles.formHeading}>
                <p className={styles.kicker}>About the student</p>
                <h2>Student details</h2>
              </div>

              <div className={styles.grid}>
                <label className={styles.fullField}>
                  Full name
                  <input
                    name="studentName"
                    required
                    autoComplete="name"
                    value={values.studentName}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Email address
                  <input
                    name="studentEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={values.studentEmail}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Phone number
                  <input
                    name="studentPhone"
                    type="tel"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit phone number"
                    maxLength={10}
                    autoComplete="tel"
                    value={values.studentPhone}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Date of birth
                  <input
                    name="dateOfBirth"
                    type="date"
                    required
                    value={values.dateOfBirth}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Education level
                  <select
                    name="educationLevel"
                    required
                    value={values.educationLevel}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      Select level
                    </option>
                    <option>School</option>
                    <option>College</option>
                    <option>University</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  School/college name
                  <input
                    name="institution"
                    required
                    value={values.institution}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  City
                  <input
                    name="city"
                    required
                    autoComplete="address-level2"
                    value={values.city}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  State
                  <input
                    name="state"
                    required
                    autoComplete="address-level1"
                    value={values.state}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <div className={styles.actions}>
                <span />
                <button
                  className={styles.primaryButton}
                  type="submit"
                >
                  Continue <b>→</b>
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form
              className={styles.form}
              onSubmit={continueFromStep}
            >
              <div className={styles.formHeading}>
                <p className={styles.kicker}>About the guardian</p>
                <h2>Parent / guardian details</h2>
              </div>

              <div className={styles.grid}>
                <label>
                  Guardian full name
                  <input
                    name="guardianName"
                    required
                    autoComplete="name"
                    value={values.guardianName}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Relationship with student
                  <select
                    name="relationship"
                    required
                    value={values.relationship}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      Select relationship
                    </option>
                    <option>Parent</option>
                    <option>Guardian</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Phone number
                  <input
                    name="guardianPhone"
                    type="tel"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit phone number"
                    maxLength={10}
                    autoComplete="tel"
                    value={values.guardianPhone}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Email address
                  <input
                    name="guardianEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={values.guardianEmail}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <label className={styles.consent}>
                <input
                  name="minorConsent"
                  type="checkbox"
                  required
                  checked={values.minorConsent}
                  onChange={handleConsentChange}
                />
                <span>
                  I am the parent/guardian or have permission to
                  register this student, and consent to being contacted
                  about this enquiry.
                </span>
              </label>

              <div className={styles.actions}>
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => setStep(1)}
                >
                  ← Previous
                </button>

                <button
                  className={styles.primaryButton}
                  type="submit"
                >
                  Continue <b>→</b>
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className={styles.form}>
              <div className={styles.formHeading}>
                <p className={styles.kicker}>Review & proceed</p>
                <h2>Package summary</h2>
              </div>

              <div className={styles.summaryCard}>
                <div>
                  <span>Selected package</span>
                  <h3>{selectedPackage.name}</h3>
                </div>

                <div className={styles.summaryPrices}>
                  {selectedPackage.originalPrice && (
                    <div className={styles.originalRow}>
                      <span className={styles.originalPrice}>
                        {selectedPackage.originalPrice}
                      </span>
                      <span className={styles.discountBadge}>
                        {selectedPackage.discount}
                      </span>
                    </div>
                  )}

                  <span>Final price</span>
                  <strong>{selectedPackage.finalPrice}</strong>
                </div>
              </div>

              {submitError && (
                <p role="alert" className={styles.description}>
                  {submitError}
                </p>
              )}

              {registrationComplete ? (
                <div
                  className={styles.demoSuccess}
                  role="status"
                >
                  <span>✓</span>
                  <div>
                    <strong>
                      Registration received successfully!
                    </strong>
                    <p>
                      Your student details and package order have been
                      saved successfully.
                    </p>
                    <p>
                      Online payment through Razorpay will be available
                      soon. Your payment is currently pending.
                    </p>
                  </div>
                </div>
              ) : (
                <button
                  className={styles.paymentButton}
                  type="button"
                  onClick={handleRegistrationSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Submitting registration..."
                    : "Pay Now"}
                  {!isSubmitting && <b>→</b>}
                </button>
              )}

              <div className={styles.actions}>
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => setStep(2)}
                >
                  ← Previous
                </button>

                {registrationComplete && (
                  <Link
                    className={styles.secondaryButton}
                    href="/pricing"
                  >
                    Back to pricing
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function RegisterContent({
  packages,
}: {
  packages: Package[];
}) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <RegisterForm packages={packages} />
    </Suspense>
  );
}
