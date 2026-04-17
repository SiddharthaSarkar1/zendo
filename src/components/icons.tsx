import type { SVGProps } from 'react';

export function ZenDoLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 7.5L7.5 4" />
      <path d="M7.5 20L4 16.5" />
      <path d="M16.5 4L20 7.5" />
      <path d="M20 16.5L16.5 20" />
      <circle cx="12" cy="12" r="8" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
