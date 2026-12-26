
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

export {};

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

type RazorpayCheckoutResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RegistrationRazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact?: string;
  };
  notes: {
    order_reference: string;
  };
  theme: {
    color: string;
  };
  handler: (
    response: RazorpayCheckoutResponse
  ) => void | Promise<void>;
  modal: {
    ondismiss: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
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

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const razorpayWindow = window as any;

    if (razorpayWindow.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    ) as HTMLScriptElement | null;

    if (existingScript) {
      existingScript.addEventListener("load", () => {
        resolve(Boolean(razorpayWindow.Razorpay));
      });

      existingScript.addEventListener("error", () => {
        resolve(false);
      });

      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => {
      resolve(Boolean(razorpayWindow.Razorpay));
    };

    script.onerror = () => {
      resolve(false);
    };

    document.body.appendChild(script);
  });
}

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
  const [registrationRequestId] = useState(() => crypto.randomUUID());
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
    if (isSubmitting || registrationComplete) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const registrationResponse = await fetch("/api/registrations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          packageId: selectedPackage.id,
          registrationRequestId,
        }),
      });

      const registrationResult = await registrationResponse.json();

      if (
        !registrationResponse.ok ||
        registrationResult.success !== true ||
        typeof registrationResult.orderId !== "string"
      ) {
        throw new Error(
          registrationResult.error ||
            registrationResult.message ||
            "Registration failed."
        );
      }

      const orderId = registrationResult.orderId;

      const orderResponse = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          registrationRequestId,
        }),
      });

      const orderResult = await orderResponse.json();

      if (
        !orderResponse.ok ||
        orderResult.success !== true ||
        typeof orderResult.keyId !== "string" ||
        typeof orderResult.razorpayOrderId !== "string" ||
        typeof orderResult.amount !== "number"
      ) {
        throw new Error(
          orderResult.message || "Unable to prepare payment."
        );
      }

      const scriptLoaded = await loadRazorpayScript();
      const razorpayWindow = window as any;

      if (!scriptLoaded || !razorpayWindow.Razorpay) {
        throw new Error(
          "Unable to load the payment window. Please try again."
        );
      }

      await new Promise<void>((resolve, reject) => {
        let verificationStarted = false;

        const checkoutOptions: RegistrationRazorpayOptions = {
          key: orderResult.keyId,
          amount: orderResult.amount,
          currency: orderResult.currency || "INR",
          name: "Career Colors",
          description: selectedPackage.name,
          order_id: orderResult.razorpayOrderId,

          prefill: {
            name: values.studentName,
            email: values.studentEmail,
            contact: values.studentPhone,
          },

          notes: {
            order_reference: orderResult.orderReference || "",
          },

          theme: {
            color: "#ffd25d",
          },

          handler: async (paymentResponse) => {
            if (verificationStarted) return;
            verificationStarted = true;

            try {
              const verificationResponse = await fetch(
                "/api/razorpay/verify-payment",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    orderId,
                    registrationRequestId,
                    razorpay_order_id:
                      paymentResponse.razorpay_order_id,
                    razorpay_payment_id:
                      paymentResponse.razorpay_payment_id,
                    razorpay_signature:
                      paymentResponse.razorpay_signature,
                  }),
                }
              );

              const verificationResult =
                await verificationResponse.json();

              if (
                !verificationResponse.ok ||
                verificationResult.success !== true ||
                verificationResult.paymentStatus !== "paid"
              ) {
                throw new Error(
                  verificationResult.message ||
                    "Payment verification failed. Please contact us before retrying."
                );
              }

              setRegistrationComplete(true);
              resolve();
            } catch (error) {
              reject(error);
            }
          },

          modal: {
            ondismiss: () => {
              if (!verificationStarted) {
                reject(
                  new Error(
                    "Payment window closed. Your registration is saved, but payment is still pending."
                  )
                );
              }
            },
          },
        };

        const checkout = new razorpayWindow.Razorpay!(
          checkoutOptions as unknown as Record<string, unknown>
        );

        checkout.open();
      });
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
          Colors journey.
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
                      Registration and payment successful!
                    </strong>
                    <p>
                      Your student details and package order have
                      been saved successfully.
                    </p>
                    <p>
                      Your payment has been verified successfully.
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
                    ? "Processing payment..."
                    : "Pay Now"}
                  {!isSubmitting && <b>→</b>}
                </button>
              )}

              <div className={styles.actions}>
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={isSubmitting || registrationComplete}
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
