
"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

type Service = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  is_available: boolean;
  follow_up_packages?: PackageOption[];
};

type PackageOption = {
  id: string;
  quantity: number;
  price: number;
  is_enabled: boolean;
};

type Props = {
  services: Service[];
  purchasePermission: Record<string, boolean>;
  purchasedServiceIds: string[];
  studentName: string;
  studentEmail: string;
};

type RazorpayInstance = {
  open(): void;
};

type RazorpayWindow = Window & {
  Razorpay?: new (
    options: Record<string, unknown>
  ) => RazorpayInstance;
};

function formatPrice(amount: number) {
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export default function AdditionalServicesSection({
  services,
  purchasePermission,
  purchasedServiceIds,
  studentName,
  studentEmail,
}: Props) {
  const [message, setMessage] = useState("");
  const [pendingServiceId, setPendingServiceId] = useState("");
  const [selectedPackages, setSelectedPackages] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (
      document.querySelector(
        'script[data-razorpay-checkout="true"]'
      )
    ) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    document.body.appendChild(script);
  }, []);

  async function purchase(serviceId: string) {
    setPendingServiceId(serviceId);
    setMessage("");

    const razorpayWindow = window as RazorpayWindow;

    try {
      const service = services.find(
        (item) => item.id === serviceId
      );

      const followUpPackages = (
        service?.follow_up_packages || []
      ).filter((item) => item.is_enabled);

      const selectedPackageId =
        selectedPackages[serviceId] ||
        followUpPackages[0]?.id;

      const selectedPackage = followUpPackages.find(
        (item) => item.id === selectedPackageId
      );

      const initiateResponse = await fetch(
        "/api/additional-services/purchase/initiate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            serviceId,
            quantity:
              service?.slug === "follow-up-session"
                ? selectedPackage?.quantity
                : undefined,
          }),
        }
      );

      const initiation = await initiateResponse.json();

      if (!initiateResponse.ok) {
        throw new Error(
          initiation.error ||
            "Purchase could not be initiated."
        );
      }

      if (!razorpayWindow.Razorpay) {
        throw new Error(
          "Razorpay checkout did not load. Please try again."
        );
      }

      const checkout = new razorpayWindow.Razorpay({
        key: initiation.keyId,
        amount: initiation.amount,
        currency: initiation.currency,
        name: "Career Colors",
        description: initiation.serviceName,
        order_id: initiation.orderId,
        prefill: {
          name: studentName,
          email: studentEmail,
        },
        handler: async (payment: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyResponse = await fetch(
              "/api/additional-services/purchase/verify",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(payment),
              }
            );

            const verification = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verification.error ||
                  "Payment verification failed."
              );
            }

            window.location.reload();
          } catch (error) {
            setMessage(
              error instanceof Error
                ? error.message
                : "Payment verification failed."
            );
            setPendingServiceId("");
          }
        },
        modal: {
          ondismiss: () => {
            setMessage(
              "Payment was cancelled or not completed."
            );
            setPendingServiceId("");
          },
        },
      });

      checkout.open();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setPendingServiceId("");
    }
  }

  return (
    <section
      className={styles.additionalServicesSection}
      id="additional-services"
    >
      <div className={styles.additionalServicesHeading}>
        <div className={styles.cardIcon}>+</div>
        <div>
          <p className={styles.cardLabel}>
            Additional Services
          </p>
          <h2>Available services</h2>
        </div>
      </div>

      {message && (
        <p
          className={styles.additionalServiceNotice}
          role="status"
        >
          {message}
        </p>
      )}

      {services.length === 0 ? (
        <p className={styles.additionalServicesEmpty}>
          No additional services are available right now.
        </p>
      ) : (
        <div className={styles.additionalServicesGrid}>
          {services.map((service) => {
            const canPurchase =
              purchasePermission[service.id] === true;

            const purchased =
              purchasedServiceIds.includes(service.id);

            const followUpPackages = (
              service.follow_up_packages || []
            ).filter((item) => item.is_enabled);

            const selectedPackageId =
              selectedPackages[service.id] ||
              followUpPackages[0]?.id;

            const selectedPackage = followUpPackages.find(
              (item) => item.id === selectedPackageId
            );

            const serviceHref =
              service.slug === "psychometric-analysis"
                ? "/student/dashboard/additional-services/psychometric"
                : service.slug === "follow-up-session"
                  ? "/student/dashboard/additional-services/follow-up-session"
                  : null;

            return (
              <article
                className={styles.additionalServiceCard}
                key={service.id}
              >
                <div className={styles.additionalServiceTop}>
                  <h3>{service.name}</h3>
                  <strong>
                    {service.slug === "follow-up-session"
                      ? formatPrice(selectedPackage?.price || 0)
                      : formatPrice(service.price)}
                  </strong>
                </div>

                {service.description && (
                  <p>{service.description}</p>
                )}

                {service.slug === "follow-up-session" &&
                  followUpPackages.length > 0 && (
                    <label
                      className={
                        styles.additionalServiceQuantity
                      }
                    >
                      Package
                      <select
                        value={selectedPackageId || ""}
                        onChange={(event) =>
                          setSelectedPackages((current) => ({
                            ...current,
                            [service.id]: event.target.value,
                          }))
                        }
                      >
                        {followUpPackages.map((item) => (
                          <option
                            value={item.id}
                            key={item.id}
                          >
                            {item.quantity}{" "}
                            {item.quantity === 1
                              ? "Session"
                              : "Sessions"}{" "}
                            — {formatPrice(item.price)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                {purchased &&
                  service.slug === "psychometric-analysis" &&
                  serviceHref && (
                    <a
                      className={
                        styles.additionalServiceAction
                      }
                      href={serviceHref}
                    >
                      Open Analysis
                    </a>
                  )}

                {(!purchased ||
                  service.slug !== "psychometric-analysis") &&
                canPurchase &&
                (service.slug !== "follow-up-session" ||
                  followUpPackages.length > 0) ? (
                  <button
                    className={
                      styles.additionalServiceAction
                    }
                    type="button"
                    disabled={
                      pendingServiceId === service.id
                    }
                    onClick={() => purchase(service.id)}
                  >
                    {pendingServiceId === service.id
                      ? "Opening payment…"
                      : "Purchase Now"}
                  </button>
                ) : !purchased ||
                  service.slug !== "psychometric-analysis" ? (
                  <>
                    <button
                      className={
                        styles.additionalServiceAction
                      }
                      type="button"
                      disabled
                    >
                      Purchase Unavailable
                    </button>

                    <p
                      className={
                        styles.additionalServiceNotice
                      }
                    >
                      Purchase permission is controlled by
                      the administrator.
                    </p>
                  </>
                ) : null}

                {service.slug === "follow-up-session" && (
                  <img
                    className={styles.followUpArtwork}
                    src="/images/Career Guidance Journey to Success.png"
                    alt=""
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
