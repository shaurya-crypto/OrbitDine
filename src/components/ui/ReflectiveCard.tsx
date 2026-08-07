"use client";

import "./ReflectiveCard.css";
import { Fingerprint, Activity, Lock } from "lucide-react";
import type { CSSProperties } from "react";

interface ReflectiveCardProps {
  color?: string;
  overlayColor?: string;
  className?: string;
  style?: CSSProperties;
  name?: string;
  role?: string;
  idNumber?: string;
}

const ReflectiveCard = ({
  color = "white",
  overlayColor = "rgba(255, 122, 0, 0.1)",
  className = "",
  style = {},
  name = "ORBITDINE MEMBER",
  role = "ORBITDINE MEMBER",
  idNumber = "0000-0000-0000",
}: ReflectiveCardProps) => {
  const cssVariables = {
    "--overlay-color": overlayColor,
    "--text-color": color,
  } as CSSProperties;

  return (
    <div
      className={`reflective-card-container ${className}`}
      style={{ ...style, ...cssVariables }}
    >
      <div className="reflective-noise" />
      <div className="reflective-sheen" />
      <div className="reflective-border" />

      <div className="reflective-content">
        <div className="card-header">
          <div className="security-badge">
            <Lock size={14} className="security-icon" />
            <span>SECURE ACCESS</span>
          </div>
          <Activity className="status-icon" size={20} />
        </div>

        <div className="card-body">
          <div className="user-info">
            <h2 className="user-name">{name}</h2>
            <p className="user-role">{role}</p>
          </div>
        </div>

        <div className="card-footer">
          <div className="id-section">
            <span className="label">MEMBER ID</span>
            <span className="value">{idNumber}</span>
          </div>
          <div className="fingerprint-section">
            <Fingerprint size={32} className="fingerprint-icon" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReflectiveCard;
