import "./StarBorder.css";
import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode } from "react";

type StarBorderProps<T extends ElementType> = {
  as?: T;
  className?: string;
  color?: string;
  speed?: string;
  thickness?: number;
  children?: ReactNode;
  style?: CSSProperties;
} & ComponentPropsWithoutRef<T>;

const StarBorder = <T extends ElementType = "button">({
  as,
  className = "",
  color = "#FF7A00",
  speed = "6s",
  thickness = 3,
  children,
  style,
  ...rest
}: StarBorderProps<T>) => {
  const Component = (as || "button") as ElementType;
  return (
    <Component
      className={`star-border-container ${className}`}
      style={{ padding: `${thickness}px 0`, ...style }}
      {...rest}
    >
      <div
        className="border-gradient-bottom"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 10%)`,
          animationDuration: speed,
        }}
      ></div>
      <div
        className="border-gradient-top"
        style={{
          background: `radial-gradient(circle, ${color}, transparent 10%)`,
          animationDuration: speed,
        }}
      ></div>
      <div className="inner-content">{children}</div>
    </Component>
  );
};

export default StarBorder;
