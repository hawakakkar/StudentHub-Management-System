import {
  FaBookOpen,
  FaTasks,
  FaCalendar,
  FaStar,
  FaArrowUp,
} from "react-icons/fa";

// Mini Trend Chart
function MiniTrend({ index }) {
  const paths = [
    "M0 55 L15 45 L27 49 L42 32 L54 38 L68 17 L82 24 L100 4",
    "M0 53 L15 42 L28 47 L43 28 L55 34 L70 15 L84 21 L100 3",
    "M0 55 L14 48 L28 38 L42 42 L56 27 L70 31 L85 12 L100 5",
    "M0 54 L14 44 L27 49 L42 33 L55 38 L70 20 L83 25 L100 4",
  ];

  const path = paths[index];
  const gradientId = `statsGradient-${index}`;

  return (
    <svg
      viewBox="0 0 100 65"
      className="absolute bottom-0 right-0 h-[75px] w-[108px]"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4d91f7" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#4d91f7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={`${path} L100 65 L0 65 Z`} fill={`url(#${gradientId})`}>
        <animate
          attributeName="opacity"
          values="0.35;0.8;0.35"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      <path
        d={path}
        fill="none"
        stroke="#4b91f5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="160"
        strokeDashoffset="160"
      >
        <animate
          attributeName="stroke-dashoffset"
          values="160;0;0"
          keyTimes="0;0.65;1"
          dur="3s"
          repeatCount="indefinite"
        />
      </path>

      <circle r="3" fill="#0861e9">
        <animateMotion
          dur="3s"
          repeatCount="indefinite"
          path={path}
          rotate="auto"
        />
      </circle>

      <circle r="5" fill="#60a5fa" opacity="0.35">
        <animateMotion dur="3s" repeatCount="indefinite" path={path} />
        <animate
          attributeName="r"
          values="3;6;3"
          dur="1.5s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}

export default function SatsCards() {
  return (
    <>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 mt-8">
        <div className="relative flex h-[103px] items-center gap-3 overflow-hidden rounded-[20px] border border-[#e1e7f5] bg-white/90 px-4 shadow-[0_4px_12px_rgba(31,60,120,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_7px_18px_rgba(31,60,120,0.13)]">
          <MiniTrend index={0} />
          <div className="relative z-10 flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-full bg-[#092453] text-white shadow-[0_5px_12px_rgba(7,29,73,0.22)]">
            <FaBookOpen size={27} />
          </div>
          <div className="relative z-10 flex min-w-0 flex-col p-3">
            <h1 className="text-[25px] font-extrabold leading-none tracking-tight text-[#071d49]">
              5
            </h1>
            <p className="mt-1 whitespace-nowrap text-[14px] font-semibold text-[#203b70]">
              My Courses
            </p>
            <div className="mt-1 flex flex-row items-center">
              <FaArrowUp size={12} className="text-green-500" />
              <p className="pl-1 text-xs font-bold text-emerald-600">1 new</p>
            </div>
          </div>
        </div>

        <div className="relative flex h-[103px] items-center gap-3 overflow-hidden rounded-[20px] border border-[#e1e7f5] bg-white/90 px-4 shadow-[0_4px_12px_rgba(31,60,120,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_7px_18px_rgba(31,60,120,0.13)]">
          <MiniTrend index={1} />
          <div className="relative z-10 flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-full bg-[#092453] text-white shadow-[0_5px_12px_rgba(7,29,73,0.22)]">
            <FaCalendar size={27} />
          </div>
          <div className="relative z-10 flex min-w-0 flex-col p-3">
            <h1 className="text-[25px] font-extrabold leading-none tracking-tight text-[#071d49]">
              12
            </h1>
            <p className="mt-1 whitespace-nowrap text-[14px] font-semibold text-[#203b70]">
              Upcoming Classes
            </p>
            <div className="mt-1 flex flex-row items-center">
              <FaArrowUp size={12} className="text-green-500" />
              <p className="pl-1 text-xs font-bold text-emerald-600">2%</p>
            </div>
          </div>
        </div>

        <div className="relative flex h-[103px] items-center gap-3 overflow-hidden rounded-[20px] border border-[#e1e7f5] bg-white/90 px-4 shadow-[0_4px_12px_rgba(31,60,120,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_7px_18px_rgba(31,60,120,0.13)]">
          <MiniTrend index={2} />
          <div className="relative z-10 flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-full bg-[#092453] text-white shadow-[0_5px_12px_rgba(7,29,73,0.22)]">
            <FaTasks size={27} />
          </div>
          <div className="relative z-10 flex min-w-0 flex-col p-3">
            <h1 className="text-[25px] font-extrabold leading-none tracking-tight text-[#071d49]">
              3
            </h1>
            <p className="mt-1 whitespace-nowrap text-[14px] font-semibold text-[#203b70]">
              Assignments
            </p>
            <div className="mt-1 flex flex-row items-center">
              <FaArrowUp size={12} className="text-green-500" />
              <p className="pl-1 text-xs font-bold text-emerald-600">
                1 pending
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex h-[103px] items-center gap-3 overflow-hidden rounded-[20px] border border-[#e1e7f5] bg-white/90 px-4 shadow-[0_4px_12px_rgba(31,60,120,0.09)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_7px_18px_rgba(31,60,120,0.13)]">
          <MiniTrend index={3} />
          <div className="relative z-10 flex h-[66px] w-[66px] shrink-0 items-center justify-center rounded-full bg-[#092453] text-white shadow-[0_5px_12px_rgba(7,29,73,0.22)]">
            <FaStar size={27} />
          </div>
          <div className="relative z-10 flex min-w-0 flex-col p-3">
            <h1 className="text-[25px] font-extrabold leading-none tracking-tight text-[#071d49]">
              18.5
            </h1>
            <p className="mt-1 whitespace-nowrap text-[14px] font-semibold text-[#203b70]">
              My GPA
            </p>
            <div className="mt-1 flex flex-row items-center">
              <FaArrowUp size={12} className="text-green-500" />
              <p className="pl-1 text-xs font-bold text-emerald-600">
                2 pending
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
