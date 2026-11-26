import type { ServiceIconKey, VehicleIconKey } from "@/config/site.config";

type IconProps = {
  className?: string;
};

export function VehicleIcon({ type, className = "h-7 w-7" }: { type: VehicleIconKey; className?: string }) {
  switch (type) {
    case "auto":
      return (
        <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 15.5V13c0-1.1.7-2 1.8-2.3l2.6-.7 3-4.2C12 5 13 4.5 14 4.5h7.6c1 0 2 .5 2.6 1.3l3.1 4.2 2.9.7c1.1.3 1.8 1.2 1.8 2.3v2.5c0 .8-.7 1.5-1.5 1.5H29" />
          <path d="M12.5 17h11" />
          <path d="M7 17H5.5c-.8 0-1.5-.7-1.5-1.5" />
          <circle cx="9.75" cy="17" r="2.75" />
          <circle cx="26.25" cy="17" r="2.75" />
          <path d="M10.5 10h14.5" />
        </svg>
      );
    case "suv":
      return (
        <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4.5 15.5V11l2.2-5.2c.4-.8 1.2-1.3 2.1-1.3h14.4c1 0 1.9.5 2.4 1.4l2.7 4.4 2.2.7c.9.3 1.5 1.1 1.5 2v2.5c0 .8-.7 1.5-1.5 1.5H29" />
          <path d="M12.5 17h11" />
          <path d="M7 17H6c-.8 0-1.5-.7-1.5-1.5" />
          <circle cx="9.75" cy="17" r="2.75" />
          <circle cx="26.25" cy="17" r="2.75" />
          <path d="M7 10.2h20.5" />
          <path d="M16 4.5v5.7" />
        </svg>
      );
    case "camioneta":
      return (
        <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3.5 11.5h11.5V6c0-.8.7-1.5 1.5-1.5h6.2c.9 0 1.8.5 2.3 1.3l2.7 4.2 3.1.9c1 .3 1.7 1.2 1.7 2.2v2.4c0 .8-.7 1.5-1.5 1.5h-1.8" />
          <path d="M3.5 11.5v4c0 .8.7 1.5 1.5 1.5h2" />
          <path d="M12.5 17h11.2" />
          <circle cx="9.75" cy="17" r="2.75" />
          <circle cx="26.5" cy="17" r="2.75" />
          <path d="M17.5 10h9.5" />
        </svg>
      );
    case "moto":
      return (
        <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="9" cy="16.5" r="3.5" />
          <circle cx="27" cy="16.5" r="3.5" />
          <path d="M9 16.5l5.5-6.5h6l3.5 6.5" />
          <path d="M14.5 10l-3-2.5H8.5" />
          <path d="M21 6.5h3.5l2.5 10" />
          <path d="M14.5 15.5h6" />
        </svg>
      );
    case "furgoneta":
      return (
        <svg viewBox="0 0 36 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 15.5V6.5C4 5.4 4.9 4.5 6 4.5h17.8c1 0 2 .6 2.4 1.5l3.2 4.3 1.6.9c.6.4 1 1 1 1.8v2.5c0 .8-.7 1.5-1.5 1.5H29" />
          <path d="M12.5 17h11" />
          <path d="M7 17H5.5c-.8 0-1.5-.7-1.5-1.5" />
          <circle cx="9.75" cy="17" r="2.75" />
          <circle cx="26.25" cy="17" r="2.75" />
          <path d="M22.5 4.5v6h6.8" />
        </svg>
      );
  }
}

export function ServiceIcon({ type, className = "h-5 w-5" }: { type: ServiceIconKey; className?: string }) {
  switch (type) {
    case "engine":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7 7h10l2 3v6a2 2 0 0 1-2 2H7l-2-2v-6l2-3Z" />
          <path d="M10 4h4" />
          <path d="M12 4v3" />
          <path d="M2 10v6" />
          <path d="M2 13h3" />
          <path d="M19 11h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2" />
          <circle cx="12" cy="12.5" r="2" />
        </svg>
      );
    case "brakes":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2.8" />
          <path d="M17.5 6.5a8 8 0 0 1 0 11" strokeWidth="2.4" />
          <path d="M12 6.5v1.2M12 16.3v1.2M6.5 12h1.2" />
        </svg>
      );
    case "scanner":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="3" y="4" width="18" height="13" rx="2.5" />
          <path d="M7 11h2.2l1.6-3.2 2.4 6.4 1.6-3.2H17" />
          <path d="M8 20h8" />
          <path d="M12 17v3" />
        </svg>
      );
    case "inspection":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z" />
          <path d="M9 12.2l2 2 4.2-4.4" />
        </svg>
      );
    case "suspension":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 3h6" />
          <path d="M12 3v3" />
          <path d="M8 7l8 2.5-8 2.5 8 2.5-8 2.5" />
          <path d="M12 17v4" />
          <path d="M9 21h6" />
        </svg>
      );
    case "tire":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 7.5V3M12 21v-4.5M7.5 12H3M21 12h-4.5" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" />
        </svg>
      );
    case "battery":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="3" y="7" width="18" height="12" rx="2" />
          <path d="M7 7V5h3v2M14 7V5h3v2" />
          <path d="M13 10l-2.2 3.2h2.6L11.2 16" />
        </svg>
      );
    case "ac":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
          <path d="M10 5l2 2 2-2M10 19l2-2 2 2" />
        </svg>
      );
    case "paint":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M14.5 4.5l5 5-9.8 9.8-5.2.7.7-5.2 9.3-10.3Z" />
          <path d="M12.5 6.5l5 5" />
          <path d="M4 20h16" />
        </svg>
      );
    case "wash":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3.5c0 0-5.5 6.1-5.5 10.2a5.5 5.5 0 0 0 11 0C17.5 9.6 12 3.5 12 3.5Z" />
          <path d="M9.5 14.2a2.6 2.6 0 0 0 2.6 2.3" />
          <path d="M18.5 4.5v3M17 6h3" />
        </svg>
      );
    case "wrench":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8l-5.2 5.2a1.8 1.8 0 0 0 2.6 2.6l5.2-5.2a4.5 4.5 0 0 0 5.8-5.8l-2.5 2.5-2.6-2.6 2.5-2.5Z" />
        </svg>
      );
  }
}

export function WhatsAppIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.2Z" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

export function MapPinIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function ClockIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function StarIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5l2.93 5.94 6.56.95-4.75 4.63 1.12 6.53L12 17.47 6.14 20.55l1.12-6.53L2.51 9.39l6.56-.95L12 2.5Z" />
    </svg>
  );
}

export function ShieldCheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z" />
      <path d="M9 12.2l2 2 4.2-4.4" />
    </svg>
  );
}

export function CopyIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function ExternalLinkIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 3h6v6" />
      <path d="M10 14L21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

