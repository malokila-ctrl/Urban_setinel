import { Badge } from "@/components/ui/badge";
import {
  SEVERITY_CLASS, SEVERITY_LABEL, STATUS_CLASS, STATUS_LABEL, TYPE_LABEL,
} from "@/lib/incidents";
import type { IncidentSeverity, IncidentStatus, IncidentType } from "@/types/domain";

export function SeverityBadge({ value }: { value: IncidentSeverity }) {
  return (
    <Badge variant="outline" className={SEVERITY_CLASS[value]}>
      {SEVERITY_LABEL[value]}
    </Badge>
  );
}

export function StatusBadge({ value }: { value: IncidentStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASS[value]}>
      {STATUS_LABEL[value]}
    </Badge>
  );
}

export function TypeBadge({ value }: { value: IncidentType }) {
  return <Badge variant="secondary">{TYPE_LABEL[value]}</Badge>;
}
