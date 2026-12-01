export const EVENT_NAMES = [
  "Welcome Meeting",
  "Welcome Days",
  "Integration Weekend",
  "Plataforma Local"
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export type EventAttendance = "yes" | "no" | "unknown" | "unset";

export const EVENT_ATTENDANCE_OPTIONS: { value: EventAttendance; label: string }[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No" },
  { value: "unknown", label: "No sabe" },
  { value: "unset", label: "Sin definir" }
];

export const EMPTY_EVENTS: Record<EventName, EventAttendance> = {
  "Welcome Meeting": "unset",
  "Welcome Days": "unset",
  "Integration Weekend": "unset",
  "Plataforma Local": "unset"
};

export const normalizeEventAttendance = (value: unknown): EventAttendance => {
  if (value === true || value === "yes" || value === "true") return "yes";
  if (value === false || value === "no" || value === "false") return "no";
  if (value === null || value === "unknown" || value === "null") return "unknown";
  return "unset";
};

export const normalizeEvents = (events: unknown): Record<EventName, EventAttendance> => {
  const source =
    events && typeof events === "object" ? (events as Record<string, unknown>) : {};

  return EVENT_NAMES.reduce<Record<EventName, EventAttendance>>(
    (acc, eventName) => {
      acc[eventName] = normalizeEventAttendance(source[eventName]);
      return acc;
    },
    { ...EMPTY_EVENTS }
  );
};
