// One authored icon set: 20px grid, 1.75 stroke, round caps.
type P = { className?: string };

function Svg({ className, children }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="8.75" cy="8.75" r="5.25" />
    <path d="M12.75 12.75 17 17" />
  </Svg>
);

export const ResetIcon = (p: P) => (
  <Svg {...p}>
    <path d="M3.5 4v4h4" />
    <path d="M4 12a6.25 6.25 0 1 0 1.2-5.6L3.5 8" />
  </Svg>
);

export const WorkspaceIcon = (p: P) => (
  <Svg {...p}>
    <rect x="3" y="3.5" width="14" height="13" rx="2" />
    <path d="M3 7.5h14M7 11h6M7 13.75h4" />
  </Svg>
);

export const SourcesIcon = (p: P) => (
  <Svg {...p}>
    <path d="M5 2.75h6.5L15.5 6.75v10.5H5z" />
    <path d="M11.25 2.75v4.25h4.25M8 10.5h4.5M8 13.5h4.5" />
  </Svg>
);

export const SessionIcon = (p: P) => (
  <Svg {...p}>
    <path d="M3.5 16.5h13" />
    <path d="M6 13.5V9M10 13.5V5M14 13.5v-6" />
  </Svg>
);

export const ChevronRight = (p: P) => (
  <Svg {...p}>
    <path d="m8 5 5 5-5 5" />
  </Svg>
);

export const AlertIcon = (p: P) => (
  <Svg {...p}>
    <path d="M10 3.25 17.5 16.5h-15z" />
    <path d="M10 8.25v3.5M10 14.25v.01" />
  </Svg>
);

export const CheckIcon = (p: P) => (
  <Svg {...p}>
    <path d="m4.5 10.5 3.5 3.5 7.5-8" />
  </Svg>
);

export const QuestionIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="10" cy="10" r="7" />
    <path d="M8 8a2 2 0 1 1 2.75 1.85c-.5.2-.75.6-.75 1.15v.5M10 13.75v.01" />
  </Svg>
);

export const ArrowUpLeft = (p: P) => (
  <Svg {...p}>
    <path d="M14.5 14.5 5.5 5.5M5.5 12V5.5H12" />
  </Svg>
);

export const ClockIcon = (p: P) => (
  <Svg {...p}>
    <circle cx="10" cy="10" r="7" />
    <path d="M10 6v4l2.5 1.75" />
  </Svg>
);

export function Spinner({ className }: P) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={["animate-spin", className].filter(Boolean).join(" ")} aria-hidden>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
