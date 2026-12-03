"use client";

import { useEffect } from "react";
import { initBooking } from "@/lib/booking";

// Booking flow (calendar, steps, summary, confirmation) for /booking
export default function BookingScript() {
  useEffect(() => {
    const w = window as unknown as { __lpBooking?: boolean };
    if (w.__lpBooking) return;
    w.__lpBooking = true;
    initBooking();
  }, []);
  return null;
}
