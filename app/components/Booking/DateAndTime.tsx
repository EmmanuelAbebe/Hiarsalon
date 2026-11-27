// DateAndTime.tsx
"use client";
import React from "react";
import Field from "./Field";

export default function DateTime({
  date,
  time,
  onChange,
}: {
  date: string;
  time: string;
  onChange: (patch: { date?: string; time?: string }) => void;
}) {
  return (
    <div className="space-y-4">
      <Field
        id="date"
        name="date"
        type="date"
        label="Preferred date"
        value={date}
        onChange={(e) => onChange({ date: e.target.value })}
        required
      />
      <Field
        id="time"
        name="time"
        type="time"
        label="Preferred time"
        value={time}
        onChange={(e) => onChange({ time: e.target.value })}
        required
      />
    </div>
  );
}
