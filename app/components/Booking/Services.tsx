// Services.tsx
"use client";
import { SERVICES } from "@/app/lib/servicesData";
import React from "react";

type Props = {
  selected: string[];
  onToggle: (serviceId: string) => void;
};

const LIST = SERVICES.filter((s) => s.active);

export default function Services({ selected, onToggle }: Props) {
  return (
    <div className="space-y-3">
      {LIST.map((s) => {
        const checked = selected.includes(s.id);
        return (
          <label
            key={s.id}
            className="flex items-center gap-2 text-sm cursor-pointer select-none"
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(s.id)}
              className="h-4 w-4 rounded border-gray-300 text-black focus:ring-2 focus:ring-gray-200"
            />
            <span className="text-foreground">{s.name}</span>
          </label>
        );
      })}
    </div>
  );
}
