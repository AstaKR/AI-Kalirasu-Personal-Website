import {
  Activity, Building2, Cloud, Code2, Database, HardDrive, HeartPulse, Laptop, Lock, ServerCog,
  ShieldCheck, Users, Wrench, Zap, type LucideIcon,
} from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  health: HeartPulse,
  shield: ShieldCheck,
  server: ServerCog,
  cloud: Cloud,
  code: Code2,
  leadership: Users,
  hospital: Building2,
  lock: Lock,
  database: HardDrive,
  wrench: Wrench,
  zap: Zap,
  laptop: Laptop,
  db: Database,
  activity: Activity,
};

export function Icon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  const C = iconMap[name] ?? Activity;
  return <C className={className} strokeWidth={1.6} aria-hidden="true" />;
}
