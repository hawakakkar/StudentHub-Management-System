import React from "react";

const TREND_PATHS = [
  "M2 36 C12 34 14 25 24 27 S39 35 48 23 S62 17 72 20 S88 7 108 3",
  "M2 34 C13 29 17 32 27 24 S42 29 51 19 S65 24 76 14 S95 12 108 3",
  "M2 37 C13 32 19 28 29 30 S42 19 53 21 S69 13 79 17 S96 6 108 3",
  "M2 35 C13 31 17 20 28 25 S42 30 53 19 S66 22 78 13 S96 9 108 3",
];

const AcademicStatCard = ({
  title,
  value,
  change,
  icon: Icon,
  iconBg = "bg-[#DCE8EC]",
  iconColor = "text-[#345A70]",
  trendColor = "#729DB2",
  variant = 0,
}) => {
  const path = TREND_PATHS[variant % TREND_PATHS.length];
  const gradientId = `acad-grad-${variant}-${title.replace(/\s+/g, "")}`;

  return (
    <div className="flex items-center gap-3 rounded-[17px] border border-[#E9E9E5] bg-white px-4 py-3.5 shadow-[0_3px_13px_rgba(7,23,57,0.035)] transition hover:-translate-y-0.5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconBg} ${iconColor}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium text-[#71808B]">
          {title}
        </p>
        <h3 className="truncate text-[21px] font-bold text-[#071739]">
          {value}
        </h3>
        <p className="text-[10px] font-semibold text-[#5C9479]">{change}</p>
      </div>

      <svg
        viewBox="0 0 110 45"
        className="h-[40px] w-[90px] shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={trendColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${path} L108 44 L2 44 Z`} fill={`url(#${gradientId})`} />
        <path
          d={path}
          fill="none"
          stroke={trendColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="108" cy="3" r="2.8" fill={trendColor} />
      </svg>
    </div>
  );
};

export default AcademicStatCard;
