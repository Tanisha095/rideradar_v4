import "./bus-intro.css";
import type { AnimationEvent } from "react";

type BusIntroProps = {
  onComplete: () => void;
};

export default function BusIntro({ onComplete }: BusIntroProps) {
  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      event.animationName === "bus-intro-exit"
    ) {
      onComplete();
    }
  };

  return (
    <div
      className="bus-intro"
      onAnimationEnd={handleAnimationEnd}
      role="status"
      aria-label="Mubility introduction"
    >
      <div className="bus-intro__brand">
        <div className="bus-intro__wordmark">MUBILITY</div>
        <div className="bus-intro__tagline">Every Journey, Predictable.</div>
      </div>

      <div className="bus-intro__journey" aria-hidden="true">
        <div className="bus-intro__road">
          <div className="bus-intro__road-line" />
        </div>

        <div className="bus-intro__vehicle">
          <svg
            className="bus-intro__bus"
            viewBox="0 0 180 92"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 18C18 11.4 23.4 6 30 6H142C153 6 162 15 162 26V68H10V26C10 21.6 13.6 18 18 18Z"
              fill="#F7F4EC"
            />
            <path
              d="M18 18H142C153 18 162 27 162 38V45H10V26C10 21.6 13.6 18 18 18Z"
              fill="#D7A84B"
            />
            <path
              d="M29 16H57V38H29C25.7 38 23 35.3 23 32V22C23 18.7 25.7 16 29 16Z"
              fill="#173650"
            />
            <rect x="63" y="16" width="28" height="22" rx="2" fill="#173650" />
            <rect x="97" y="16" width="28" height="22" rx="2" fill="#173650" />
            <path
              d="M131 16H141C148.7 16 155 22.3 155 30V38H131V16Z"
              fill="#173650"
            />
            <rect x="22" y="51" width="56" height="5" rx="2.5" fill="#D7A84B" />
            <rect x="137" y="48" width="18" height="13" rx="2" fill="#E9E2D3" />
            <rect x="10" y="62" width="152" height="8" rx="2" fill="#D7A84B" />
            <rect x="4" y="49" width="8" height="13" rx="3" fill="#F7F4EC" />
            <circle cx="42" cy="70" r="13" fill="#0A121B" />
            <circle
              className="bus-intro__wheel"
              cx="42"
              cy="70"
              r="7"
              fill="#AEB9C2"
              stroke="#F7F4EC"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <circle cx="132" cy="70" r="13" fill="#0A121B" />
            <circle
              className="bus-intro__wheel"
              cx="132"
              cy="70"
              r="7"
              fill="#AEB9C2"
              stroke="#F7F4EC"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          </svg>
        </div>
      </div>

      <p className="bus-intro__message">Your Journey Begins Here.</p>
    </div>
  );
}
