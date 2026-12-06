"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * Link die een pagina pas vooraf laadt als je hem aanraakt, erover beweegt of erop focust.
 * Standaard laadt Next.js élke zichtbare link meteen vooraf (inclusief grote foto's).
 * Op een telefoon met mobiel internet maakt dat de eerste pagina trager; zo blijft het snel.
 * Een expliciete prefetch-waarde gaat altijd voor.
 */
export default function SmartLink({ prefetch, onMouseEnter, onTouchStart, onFocus, ...rest }: ComponentProps<typeof NextLink>) {
  const [active, setActive] = useState(false);
  return (
    <NextLink
      {...rest}
      prefetch={prefetch !== undefined ? prefetch : active ? null : false}
      onMouseEnter={(e) => {
        setActive(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setActive(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setActive(true);
        onFocus?.(e);
      }}
    />
  );
}
