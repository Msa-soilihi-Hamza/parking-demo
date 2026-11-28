"use server";

import { headers } from "next/headers";
import { contactSchema, parseForm, type FieldErrors } from "@/lib/validation";
import { contactMessageAllowed } from "@/server/contact-budget";
import { sendContactMessage } from "@/server/mailer";

export type ContactFormState = {
  sent?: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
  values?: Record<string, string>;
};

/** The landing page's contact form: checked, limited per visitor, then e-mailed to the team. */
export async function sendContactAction(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  // A hidden field people never see: a robot filling every field gets a fake success.
  if (formData.get("website")) return { sent: true };

  const form = parseForm(contactSchema, formData);
  if (!form.ok) return { fieldErrors: form.fieldErrors, values: form.values };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await contactMessageAllowed(ip))) {
    return { error: "Trop de messages envoyés. Réessayez dans une heure, ou appelez-nous.", values: form.values };
  }

  try {
    await sendContactMessage(form.data);
  } catch (error) {
    console.error("Contact message failed", error);
    return { error: "Le message n'a pas pu partir. Réessayez, ou appelez-nous.", values: form.values };
  }
  return { sent: true };
}
