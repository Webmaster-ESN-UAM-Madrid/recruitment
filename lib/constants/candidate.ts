export type CandidateEstado = "yes" | "no" | "maybe";

export const ESTADO_OPTIONS: { value: CandidateEstado; label: string }[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No" },
  { value: "maybe", label: "Tal vez" }
];

export const ESTADO_COLORS: Record<CandidateEstado, string> = {
  yes: "#2e7d32",
  no: "#c62828",
  maybe: "#b26a00"
};

export const getEstadoLabel = (value?: string | null): string =>
  ESTADO_OPTIONS.find((option) => option.value === value)?.label ?? "";
