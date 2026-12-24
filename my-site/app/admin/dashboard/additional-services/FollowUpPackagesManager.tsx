"use client";

import { useState } from "react";
import styles from "./page.module.css";
import dashboardStyles from "../page.module.css";
import { saveFollowUpPackages } from "./actions";

type PackageOption = {
  id: string;
  quantity: number;
  price: number;
  is_enabled: boolean;
};

export default function FollowUpPackagesManager({
  serviceId,
  initialPackages,
}: {
  serviceId: string;
  initialPackages: PackageOption[];
}) {
  const [packages, setPackages] = useState(initialPackages);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update(index: number, field: "quantity" | "price" | "is_enabled", value: number | boolean) {
    setPackages((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  }

  async function save() {
    setSaving(true);
    setMessage("");
    const formData = new FormData();
    formData.set("serviceId", serviceId);
    formData.set("packages", JSON.stringify(packages));
    const result = await saveFollowUpPackages(formData);
    setMessage(result.ok ? "Packages saved successfully." : result.error || "Could not save packages.");
    setSaving(false);
  }

  return (
    <div className={styles.packageManager}>
      <h3>Follow-up Session packages</h3>
      {packages.map((item, index) => (
        <div className={styles.packageOption} key={item.id}>
          <label>
            Sessions
            <input
              type="number"
              min="1"
              step="1"
              value={item.quantity}
              onChange={(event) => update(index, "quantity", Number(event.target.value))}
            />
          </label>
          <label>
            Total price (₹)
            <input
              type="number"
              min="0"
              step="1"
              value={item.price}
              onChange={(event) => update(index, "price", Number(event.target.value))}
            />
          </label>
          <label className={styles.packageEnabled}>
            <input
              type="checkbox"
              checked={item.is_enabled}
              onChange={(event) => update(index, "is_enabled", event.target.checked)}
            />
            Enabled
          </label>
          <button
            type="button"
            className={dashboardStyles.dangerButton}
            onClick={() => setPackages((current) => current.filter((_, itemIndex) => itemIndex !== index))}
          >
            Delete
          </button>
        </div>
      ))}
      <div className={styles.packageActions}>
        <button
          type="button"
          className={dashboardStyles.addButton}
          onClick={() =>
            setPackages((current) => [
              ...current,
              {
                id: crypto.randomUUID(),
                quantity: 1,
                price: 0,
                is_enabled: true,
              },
            ])
          }
        >
          Add package
        </button>
        <button type="button" className={dashboardStyles.primaryButton} onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save packages"}
        </button>
      </div>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
