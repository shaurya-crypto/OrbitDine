"use client";

import {
  useRef,
  useEffect,
  useState,
  useMemo,
  useCallback,
  type ReactNode,
  type CSSProperties,
} from "react";

export type LogoItemNode = {
  node: string;
  href?: string;
  title?: string;
  ariaLabel?: string;
};

export type LogoItemImage = {
  src: string;
  alt?: string;
  href?: string;
  title?: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
};

export type LogoItem = LogoItemNode | LogoItemImage;

interface LogoLoopProps {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  width?: number | string;
  logoHeight?: number;
  gap?: number;
  pauseOnHover?: boolean;
  hoverSpeed?: number;
  fadeOut?: boolean;
  fadeOutColor?: string;
  scaleOnHover?: boolean;
  renderItem?: (item: LogoItem, key: string) => ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
}

const ANIMATION_CONFIG = {
  SMOOTH_TAU: 0.25,
  MIN_COPIES: 2,
  COPY_HEADROOM: 2,
};

const isNodeItem = (item: LogoItem): item is LogoItemNode => "node" in item;

const getItemAriaLabel = (item: LogoItem): string | undefined => {
  if (isNodeItem(item)) return item.ariaLabel ?? item.title;
  return item.alt ?? item.title;
};

function LogoContent({
  item,
  scaleOnHover,
}: {
  item: LogoItem;
  scaleOnHover: boolean;
}) {
  const scaleClass = scaleOnHover
    ? "transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:scale-125"
    : "";

  if (isNodeItem(item)) {
    return (
      <span
        className={`inline-flex items-center motion-reduce:transition-none ${scaleClass}`}
        style={{ fontSize: "var(--logoloop-logoHeight)" }}
        dangerouslySetInnerHTML={{ __html: item.node }}
        aria-hidden={!!item.href && !item.ariaLabel || undefined}
      />
    );
  }

  return (
    <img
      className={`h-[var(--logoloop-logoHeight)] w-auto block object-contain [-webkit-user-drag:none] pointer-events-none motion-reduce:transition-none ${scaleClass}`}
      src={item.src}
      srcSet={(item as LogoItemImage).srcSet}
      sizes={(item as LogoItemImage).sizes}
      width={(item as LogoItemImage).width}
      height={(item as LogoItemImage).height}
      alt={(item as LogoItemImage).alt ?? ""}
      title={item.title}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}

export default function LogoLoop({
  logos,
  speed = 120,
  direction = "left",
  width = "100%",
  logoHeight = 28,
  gap = 32,
  pauseOnHover,
  hoverSpeed,
  fadeOut = false,
  fadeOutColor,
  scaleOnHover = false,
  renderItem,
  ariaLabel = "Partner logos",
  className,
  style,
}: LogoLoopProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef<HTMLUListElement>(null);

  const [seqWidth, setSeqWidth] = useState(0);
  const [seqHeight, setSeqHeight] = useState(0);
  const [copyCount, setCopyCount] = useState(ANIMATION_CONFIG.MIN_COPIES);
  const [isHovered, setIsHovered] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);

  const isVertical = direction === "up" || direction === "down";

  const effectiveHoverSpeed = useMemo<number | undefined>(() => {
    if (hoverSpeed !== undefined) return hoverSpeed;
    if (pauseOnHover === true) return 0;
    if (pauseOnHover === false) return undefined;
    return 0;
  }, [hoverSpeed, pauseOnHover]);

  const targetVelocity = useMemo(() => {
    const magnitude = Math.abs(speed);
    let directionMultiplier: number;
    if (isVertical) {
      directionMultiplier = direction === "up" ? 1 : -1;
    } else {
      directionMultiplier = direction === "left" ? 1 : -1;
    }
    const speedMultiplier = speed < 0 ? -1 : 1;
    return magnitude * directionMultiplier * speedMultiplier;
  }, [speed, direction, isVertical]);

  const cssVariables = useMemo(
    () =>
      ({
        "--logoloop-gap": `${gap}px`,
        "--logoloop-logoHeight": `${logoHeight}px`,
        ...(fadeOutColor ? { "--logoloop-fadeColor": fadeOutColor } : {}),
      }) as CSSProperties,
    [gap, logoHeight, fadeOutColor]
  );

  const rootClasses = useMemo(
    () =>
      [
        "relative group",
        isVertical ? "overflow-hidden h-full inline-block" : "overflow-x-hidden",
        "[--logoloop-gap:32px] [--logoloop-logoHeight:28px]",
        "[--logoloop-fadeColorAuto:#ffffff] dark:[--logoloop-fadeColorAuto:#0b0b0b]",
        scaleOnHover && "py-[calc(var(--logoloop-logoHeight)*0.1)]",
        className,
      ]
        .filter(Boolean)
        .join(" "),
    [isVertical, scaleOnHover, className]
  );

  const containerStyle = useMemo(() => {
    const w = typeof width === "number" ? `${width}px` : width;
    return {
      ...(isVertical ? (w !== "100%" && w ? { width: w } : {}) : { width: w ?? "100%" }),
      ...cssVariables,
      ...style,
    } as CSSProperties;
  }, [width, isVertical, cssVariables, style]);

  const updateDimensions = useCallback(() => {
    if (!containerRef.current || !seqRef.current) return;

    const containerWidth = containerRef.current.clientWidth;
    const sequenceRect = seqRef.current.getBoundingClientRect();
    const sequenceWidth = sequenceRect.width;
    const sequenceHeight = sequenceRect.height;

    if (isVertical) {
      const parentHeight = containerRef.current.parentElement?.clientHeight ?? 0;
      if (parentHeight > 0) {
        containerRef.current.style.height = `${Math.ceil(parentHeight)}px`;
      }
      if (sequenceHeight > 0) {
        setSeqHeight(Math.ceil(sequenceHeight));
        const viewport =
          containerRef.current.clientHeight || parentHeight || sequenceHeight;
        const copiesNeeded =
          Math.ceil(viewport / sequenceHeight) +
          ANIMATION_CONFIG.COPY_HEADROOM;
        setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded));
      }
    } else if (sequenceWidth > 0) {
      setSeqWidth(Math.ceil(sequenceWidth));
      const copiesNeeded =
        Math.ceil(containerWidth / sequenceWidth) +
        ANIMATION_CONFIG.COPY_HEADROOM;
      setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, copiesNeeded));
    }
  }, [isVertical]);

  const handleMouseEnter = useCallback(() => {
    if (effectiveHoverSpeed !== undefined) setIsHovered(true);
  }, [effectiveHoverSpeed]);

  const handleMouseLeave = useCallback(() => {
    if (effectiveHoverSpeed !== undefined) setIsHovered(false);
  }, [effectiveHoverSpeed]);

  useEffect(() => {
    const container = containerRef.current;
    const seq = seqRef.current;
    if (!container || !seq) return;

    const ro = new ResizeObserver(updateDimensions);
    ro.observe(container);
    ro.observe(seq);

    const images = seq.querySelectorAll("img");
    if (images.length === 0) {
      updateDimensions();
    } else {
      let remaining = images.length;
      const handleLoad = () => {
        remaining -= 1;
        if (remaining === 0) updateDimensions();
      };
      images.forEach((img) => {
        if (img.complete) {
          handleLoad();
        } else {
          img.addEventListener("load", handleLoad, { once: true });
          img.addEventListener("error", handleLoad, { once: true });
        }
      });
    }

    return () => {
      ro.disconnect();
    };
  }, [updateDimensions, logos]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const seqSize = isVertical ? seqHeight : seqWidth;

    if (seqSize > 0) {
      offsetRef.current = ((offsetRef.current % seqSize) + seqSize) % seqSize;
      track.style.transform = isVertical
        ? `translate3d(0, ${-offsetRef.current}px, 0)`
        : `translate3d(${-offsetRef.current}px, 0, 0)`;
    }

    if (prefersReduced) {
      track.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const animate = (timestamp: number) => {
      if (lastTimestampRef.current === null)
        lastTimestampRef.current = timestamp;

      const deltaTime =
        Math.max(0, timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      const target =
        isHovered && effectiveHoverSpeed !== undefined
          ? effectiveHoverSpeed
          : targetVelocity;

      const easingFactor =
        1 - Math.exp(-deltaTime / ANIMATION_CONFIG.SMOOTH_TAU);
      velocityRef.current += (target - velocityRef.current) * easingFactor;

      const currentSeqSize = isVertical ? seqHeight : seqWidth;

      if (currentSeqSize > 0) {
        let nextOffset =
          offsetRef.current + velocityRef.current * deltaTime;
        nextOffset =
          ((nextOffset % currentSeqSize) + currentSeqSize) % currentSeqSize;
        offsetRef.current = nextOffset;

        track.style.transform = isVertical
          ? `translate3d(0, ${-offsetRef.current}px, 0)`
          : `translate3d(${-offsetRef.current}px, 0, 0)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimestampRef.current = null;
    };
  }, [seqWidth, seqHeight, isVertical, targetVelocity, effectiveHoverSpeed, isHovered]);

  const fadeOverlay = (
    <>
      {isVertical ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[clamp(24px,8%,120px)]"
            style={{
              background: `linear-gradient(to bottom, var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%, rgba(0,0,0,0) 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[clamp(24px,8%,120px)]"
            style={{
              background: `linear-gradient(to top, var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%, rgba(0,0,0,0) 100%)`,
            }}
          />
        </>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[clamp(24px,8%,120px)]"
            style={{
              background: `linear-gradient(to right, var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%, rgba(0,0,0,0) 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[clamp(24px,8%,120px)]"
            style={{
              background: `linear-gradient(to left, var(--logoloop-fadeColor, var(--logoloop-fadeColorAuto)) 0%, rgba(0,0,0,0) 100%)`,
            }}
          />
        </>
      )}
    </>
  );

  return (
    <div
      ref={containerRef}
      className={rootClasses}
      style={containerStyle}
      role="region"
      aria-label={ariaLabel}
    >
      {fadeOut && fadeOverlay}

      <div
        ref={trackRef}
        className={`flex will-change-transform select-none relative z-0 motion-reduce:transform-none ${
          isVertical ? "flex-col h-max w-full" : "flex-row w-max"
        }`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {Array.from({ length: copyCount }).map((_, copyIndex) => (
          <ul
            key={`copy-${copyIndex}`}
            className={`flex items-center ${isVertical ? "flex-col" : ""}`}
            role="list"
            aria-hidden={copyIndex > 1 || undefined}
            ref={copyIndex === 0 ? seqRef : undefined}
          >
            {logos.map((item, itemIndex) => (
              <li
                key={`${copyIndex}-${itemIndex}`}
                className={`flex-none text-[length:var(--logoloop-logoHeight)] leading-[1] ${
                  isVertical
                    ? "mb-[var(--logoloop-gap)]"
                    : "mr-[var(--logoloop-gap)]"
                } ${scaleOnHover ? "overflow-visible group/item" : ""}`}
                role="listitem"
              >
                {renderItem ? (
                  renderItem(item, `${copyIndex}-${itemIndex}`)
                ) : item.href ? (
                  <a
                    className={`inline-flex items-center no-underline rounded transition-opacity duration-200 ease-linear hover:opacity-80 focus-visible:outline focus-visible:outline-current focus-visible:outline-offset-2`}
                    href={item.href}
                    aria-label={getItemAriaLabel(item) || "logo link"}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <LogoContent item={item} scaleOnHover={scaleOnHover} />
                  </a>
                ) : (
                  <LogoContent item={item} scaleOnHover={scaleOnHover} />
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
