

import { EventStatus } from "../../types/event";
import { Badge } from "@/components/ui/badge";

type StatusBadgeProps = {
  status: EventStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "Avans primljen":
    case "Avans":
      return <Badge className="bg-green-600">Avans</Badge>;

    case "Čeka avans":
      return <Badge className="bg-yellow-500">Čeka avans</Badge>;

    case "Ponuda":
      return <Badge className="bg-blue-600">Ponuda</Badge>;

    case "Potvrđeno":
      return <Badge className="bg-indigo-600">Potvrđeno</Badge>;

    case "U toku":
      return <Badge className="bg-violet-700">U toku</Badge>;

    case "Završeno":
      return <Badge className="bg-gray-700">Završeno</Badge>;

    case "Otkazano":
      return <Badge variant="destructive">Otkazano</Badge>;
  }
}