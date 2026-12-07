"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

const EMPTY = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * Foto die pas laadt als hij bijna in beeld komt. Voor foto's in veegrijen en lange lijsten:
 * de browser laadt "lazy" foto's op mobiel internet al ruim van tevoren, waardoor ze
 * bandbreedte afsnoepen van de grote kopfoto. Deze wacht echt tot je erheen scrollt of veegt.
 */
export function LazyImg({ src, srcSet, alt = "", ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setShow(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    // In een veegrij kijken we naar de hele rij: komt die in beeld, dan laden alle foto's
    // erin, zodat ze er al staan als je gaat vegen.
    io.observe(el.closest(".overflow-x-auto") ?? el);
    return () => io.disconnect();
  }, []);
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={show ? src : EMPTY} srcSet={show ? srcSet : undefined} alt={alt} decoding="async" {...rest} />;
}
