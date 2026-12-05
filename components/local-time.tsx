"use client";

import { useSyncExternalStore } from "react";
import { SITE_CITY, SITE_TIME_ZONE } from "@/lib/site";

const MINUTE_MS = 60_000;
const NIGHT_END_HOUR = 5;

const timeFormat = new Intl.DateTimeFormat("en-US", { timeZone: SITE_TIME_ZONE, hour: "numeric", minute: "2-digit" });
const hourFormat = new Intl.DateTimeFormat("en-US", { timeZone: SITE_TIME_ZONE, hour: "numeric", hourCycle: "h23" });

const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, MINUTE_MS);
  return () => clearInterval(id);
};

const currentMinute = () => Math.floor(Date.now() / MINUTE_MS);

export default function LocalTime() {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  const now = minute === null ? null : new Date(minute * MINUTE_MS);
  const lateNight = now !== null && Number(hourFormat.format(now)) < NIGHT_END_HOUR;

  return (
    <p className="font-custom2 text-fg-subtle text-xs">
      {SITE_CITY} {now ? timeFormat.format(now).toLowerCase() : "--:--"}
      {lateNight && " · up this late? go get some sleep :)"}
    </p>
  );
}
