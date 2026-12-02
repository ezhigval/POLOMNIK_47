"use client";

import { useState } from "react";
import { updateBookingStatusAction } from "@/app/management/actions";
import { formatManagementBookingStatus } from "@/lib/format";

const NEXT_STATUSES: Record<string, readonly string[]> = {
  NEW: ["CONTACTED", "CANCELLED"],
  CONTACTED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

type BookingStatusFormProps = {
  bookingId: string;
  currentStatus: string;
};

export function BookingStatusForm({ bookingId, currentStatus }: BookingStatusFormProps) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const statuses = [currentStatus, ...(NEXT_STATUSES[currentStatus] ?? [])];
  const selectedStatus = statuses.includes(status) ? status : currentStatus;

  async function onSubmit() {
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const result = await updateBookingStatusAction(bookingId, selectedStatus);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSaved(true);
    } catch {
      setError("Не удалось подтвердить изменение статуса. Обновите страницу и проверьте заявку.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor={`status-${bookingId}`}>
          Статус заявки
        </label>
        <select
          id={`status-${bookingId}`}
          value={selectedStatus}
          disabled={loading || statuses.length === 1}
          onChange={(event) => {
            setStatus(event.target.value);
            setSaved(false);
          }}
          className="input-field py-2 text-sm"
        >
          {statuses.map((value) => (
            <option key={value} value={value}>
              {formatManagementBookingStatus(value)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || selectedStatus === currentStatus}
          className="btn-primary px-4 py-2"
        >
          {loading ? "..." : "Сохранить"}
        </button>
      </div>
      {error ? <span role="alert" className="text-sm text-red-700">{error}</span> : null}
      {saved ? <span className="text-sm text-emerald-700">Сохранено</span> : null}
    </div>
  );
}
