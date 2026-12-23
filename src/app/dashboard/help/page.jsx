"use client";
/** dashboard/help/page.jsx - Onboarding and help center for brokers/agents. */
import { useState } from "react";
import { ChevronDown, ChevronRight, Search, FilePlus2, CopyX, Scale } from "lucide-react";
import Card from "@/components/ui/Card";

const FAQ = [
  { q: "How do I register a new client?", a: "Go to 'Register Client' from the sidebar. Fill in the client's name, phone number, visit date, and property interest. The first valid registration on a phone number owns the client." },
  { q: "What happens if someone already registered this client?", a: "The system blocks duplicate registrations and creates a 'Duplicate Attempt' record. An admin can create a dispute to resolve ownership." },
  { q: "How do I check if a client already exists?", a: "Use 'Check Client' and enter the phone number. The system shows if someone already owns that client." },
  { q: "Can I edit a client's details?", a: "No — brokers can only register. Admin can edit and update client details. Contact your admin if something is wrong." },
  { q: "What is a dispute?", a: "If you believe you have the rightful ownership of a client that was registered by someone else, you can raise a dispute. An admin will review and decide." },
  { q: "How long does ownership last?", a: "Ownership expires after 90 days. You'll be notified before expiry and can request renewal." },
  { q: "What does KYC mean?", a: "Know Your Customer (KYC) is a verification process. Admins verify your identity before you can access certain features." },
];

export default function HelpPage() {
  const [open, setOpen] = useState(null);

  return (
    <div className="mx-auto max-w-3xl space-y-gridgap">
      <div className="text-center">
        <h1 className="text-section-title font-serif">Help Center</h1>
        <p className="text-section-sub text-ink-muted mt-2">Frequently asked questions about the Client Ownership Registry.</p>
      </div>

      <Card>
        <h2 className="text-item-title font-serif mb-4">Quick Start Guide</h2>
        <ol className="list-inside list-decimal space-y-2 text-[15px]">
          <li>Use <strong>Check Client</strong> to search by phone before registering.</li>
          <li>Use <strong>Register Client</strong> to record a new registration.</li>
          <li>View your <strong>My Registrations</strong> to see all your clients.</li>
          <li>Check <strong>My Disputes</strong> for dispute status.</li>
          <li>Use <strong>My Profile</strong> to see your account details.</li>
        </ol>
      </Card>

      <Card>
        <h2 className="text-item-title font-serif mb-4">Frequently Asked Questions</h2>
        <div className="divide-y divide-card-border">
          {FAQ.map((item, i) => (
            <div key={i} className="py-0">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between py-4 text-left text-[15px] font-medium hover:text-accent transition">
                <span>{item.q}</span>
                {open === i ? <ChevronDown className="h-5 w-5 shrink-0" /> : <ChevronRight className="h-5 w-5 shrink-0" />}
              </button>
              {open === i && <p className="pb-4 text-[14px] text-ink-muted leading-relaxed">{item.a}</p>}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-item-title font-serif mb-4">Contact Support</h2>
        <p className="text-[14px] text-ink-muted">If you need further assistance, please contact your admin or reach out to support at <strong>Emperium</strong>.</p>
      </Card>
    </div>
  );
}
