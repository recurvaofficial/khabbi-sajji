import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";
import {
  buildReservationWhatsAppUrl,
  validateReservation,
} from "../utils/orderLogic";

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ReservationSection() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(getTodayDateString);
  const [time, setTime] = useState("20:00");
  const [guests, setGuests] = useState("4");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedUrl, setConfirmedUrl] = useState<string | null>(null);

  const todayMin = getTodayDateString();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateReservation({ name, phone, date, time, guests, notes }, todayMin);
    if (!res.valid) {
      setErrors(res.errors);
      setConfirmedUrl(null);
      return;
    }

    setErrors({});
    setConfirmedUrl(
      buildReservationWhatsAppUrl({ name, phone, date, time, guests, notes })
    );
  };

  return (
    <section
      id="reservation"
      className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
          Reserve a table
        </h2>
        <p className="mt-2 text-sm text-[#F5EBDD]/75">
          {SITE_CONFIG.contact.hoursDisplay}. Bookings are confirmed directly on WhatsApp.
        </p>

        <div className="mt-6 rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-5 sm:p-8">
          {confirmedUrl ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#B3141B] text-[#F5EBDD]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-xl font-bold text-[#F5EBDD]">
                    Booking request ready
                  </h3>
                  <p className="mt-1 text-sm text-[#F5EBDD]/80">
                    {name} · {guests} guests · {date} at {time}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={confirmedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[#B3141B] px-5 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send booking on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setConfirmedUrl(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/20 px-4 text-sm font-semibold text-[#F5EBDD] hover:border-[#F5EBDD]/50 cursor-pointer"
                >
                  Edit details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-name"
                    className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                  >
                    Name
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    maxLength={80}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-[#F2A71B]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-phone"
                    className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                  >
                    Phone (03XX-XXXXXXX)
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    maxLength={20}
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs text-[#F2A71B]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="res-date"
                    className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                  >
                    Date
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    min={todayMin}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] [color-scheme:dark] focus:border-[#F2A71B] focus:outline-none"
                  />
                  {errors.date && (
                    <p role="alert" className="mt-1 text-xs text-[#F2A71B]">
                      {errors.date}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-time"
                    className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                  >
                    Time (2 PM – 2 AM)
                  </label>
                  <input
                    id="res-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] [color-scheme:dark] focus:border-[#F2A71B] focus:outline-none"
                  />
                  {errors.time && (
                    <p role="alert" className="mt-1 text-xs text-[#F2A71B]">
                      {errors.time}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-guests"
                    className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                  >
                    Guests
                  </label>
                  <input
                    id="res-guests"
                    type="number"
                    min={1}
                    max={40}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] focus:border-[#F2A71B] focus:outline-none"
                  />
                  {errors.guests && (
                    <p role="alert" className="mt-1 text-xs text-[#F2A71B]">
                      {errors.guests}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="res-notes"
                  className="mb-1.5 block text-sm font-medium text-[#F5EBDD]"
                >
                  Special request (optional)
                </label>
                <input
                  id="res-notes"
                  type="text"
                  maxLength={160}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Family seating or pre-order note"
                  className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#B3141B] px-6 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors cursor-pointer"
                >
                  Book via WhatsApp
                </button>
                <p className="text-xs text-[#F5EBDD]/60">
                  Your details are not stored on our servers.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
