"use client";

import type { MouseEvent, ReactNode } from "react";

const WHATSAPP_URL = "https://wa.me/918607374405";
const WHATSAPP_MESSAGE =
  "Hello Career Colors! I would like to enquire about your career counselling services. Please share more details.";

function encodeWhatsAppText(text: string) {
  return encodeURIComponent(text).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export default function WhatsAppEnquiryLink({ className, children }: { className: string; children: ReactNode }) {
  function updateWhatsAppUrl(event: MouseEvent<HTMLAnchorElement>) {
    const form = event.currentTarget.closest("form");
    const messageField = form?.elements.namedItem("message");
    const formMessage =
      messageField instanceof HTMLTextAreaElement ? messageField.value.trim() : "";
    const text = formMessage ? `${WHATSAPP_MESSAGE}\n\n${formMessage}` : WHATSAPP_MESSAGE;

    event.currentTarget.href = `${WHATSAPP_URL}?text=${encodeWhatsAppText(text)}`;
  }

  return (
    <a
      href={`${WHATSAPP_URL}?text=${encodeWhatsAppText(WHATSAPP_MESSAGE)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={updateWhatsAppUrl}
    >
      {children}
    </a>
  );
}
