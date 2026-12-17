import campus from "../../assets/Features-images/campus.jpg";
import student from "../../assets/Features-images/student.jpg";
import ai from "../../assets/Features-images/ai.jpg";
import teacher from "../../assets/Features-images/teacher.jpg";
import attendance from "../../assets/Features-images/attendance.jpg";

import {
  ArrowRight,
  BarChart3,
  GraduationCap,
  Users,
  Stars,
  CalendarCheck,
} from "lucide-react";

export default function Features() {
  const features = [
    {
      title: "Student Management",
      description: "Easily manage student records and track their progress.",
      image: student,
      icon: Users,
    },
    {
      title: "Teacher Management",
      description: "Organize and manage teachers efficiently.",
      image: teacher,
      icon: GraduationCap,
    },
    {
      title: "Attendance Tracking",
      description: "Track attendance instantly and generate reports.",
      image: attendance,
      icon: CalendarCheck,
    },
    {
      title: "AI Analytics",
      description: "Get smart insights with AI analytics and reports.",
      image: ai,
      icon: BarChart3,
    },
  ];

  return (
    <section
      id="feature"
      className="relative isolate min-h-screen overflow-hidden bg-[#f4f0e9] px-5 pb-20 pt-24 text-[#263F52] lg:px-8 lg:pt-28"
    >
      {/* Premium Silk Wave Background */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* Luxury Base */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#95aec0] via-[#f5f1e9] to-[#c4d8e7]/60" />

        {/* Floating Color Atmosphere */}
        <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-[#5f839b]/15 blur-[110px]" />

        <div className="absolute -right-40 top-[30%] h-[550px] w-[550px] rounded-full bg-[#A68868]/15 blur-[120px]" />

        {/* Artistic Silk Waves */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 1100"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="silkBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#263F52" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#5f839b" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#c4d8e7" stopOpacity="0.08" />
            </linearGradient>

            <linearGradient id="silkGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#A68868" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#A68868" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#A68868" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient id="silkWhite" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Main Flowing Blue Ribbon */}
          <path
            d="M-100 180 C250 450 450 50 780 260 S1200 500 1540 150 L1540 390 C1200 700 1050 450 750 450 S250 700 -100 390 Z"
            fill="url(#silkBlue)"
            opacity="0.16"
          />

          {/* White Silk Layer */}
          <path
            d="M-100 270 C250 530 470 160 790 350 S1200 600 1540 280"
            stroke="url(#silkWhite)"
            strokeWidth="95"
            opacity="0.7"
          />

          {/* Golden Fine Ribbon */}
          <path
            d="M-100 295 C250 555 470 185 790 375 S1200 625 1540 305"
            stroke="url(#silkGold)"
            strokeWidth="3"
          />

          {/* Deep Blue Flow */}
          <path
            d="M-100 850 C300 620 500 1050 850 820 S1250 620 1540 850"
            stroke="#263F52"
            strokeWidth="3"
            opacity="0.22"
          />

          <path
            d="M-100 885 C300 655 500 1085 850 855 S1250 655 1540 885"
            stroke="#5f839b"
            strokeWidth="2"
            opacity="0.4"
          />

          {/* Bottom Silk Shape */}
          <path
            d="M-100 1100 C300 780 500 1050 850 940 S1250 800 1540 1050 L1540 1200 L-100 1200 Z"
            fill="#5f839b"
            opacity="0.09"
          />

          {/* Delicate Gold Contours */}
          <path
            d="M-100 930 C300 700 500 1130 850 900 S1250 700 1540 930"
            stroke="#A68868"
            strokeWidth="1.5"
            opacity="0.55"
          />

          <path
            d="M-100 955 C300 725 500 1155 850 925 S1250 725 1540 955"
            stroke="#A68868"
            strokeWidth="1"
            opacity="0.3"
          />
        </svg>

        {/* Elegant Glass Highlights */}
        <div className="absolute left-[12%] top-[48%] h-40 w-40 rounded-full bg-white/50 blur-[80px]" />

        <div className="absolute bottom-[12%] right-[12%] h-64 w-64 rounded-full bg-[#5f839b]/15 blur-[100px]" />
      </div>

      {/* Main Content */}
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-8">
        {/* Feature Text */}
        <div className="max-w-[620px]">
          <div className="mt-15 mb-3 inline-flex items-center gap-2 rounded-full border border-[#5f839b]/40 bg-[#5f839b] px-5 py-3 text-sm font-bold text-white shadow-lg backdrop-blur-md">
            <Stars size={15} fill="currentColor" />
            Our Features
          </div>

          <h2 className="mb-6 text-4xl font-black leading-[1.15] tracking-tight text-[#263F52] sm:text-5xl lg:text-[54px]">
            Powerful Features for{" "}
            <span className="block bg-gradient-to-r from-[#2d526f] via-[#5f839b] to-[#A68868] bg-clip-text text-transparent">
              Smart Education
            </span>
          </h2>

          <p className="mb-8 max-w-[540px] text-base font-medium leading-7 text-[#2d526f] sm:text-lg">
            Everything you need to manage and enhance the educational
            experience.
          </p>

          <a
            href="#about"
            className="inline-flex items-center justify-center gap-4 rounded-full border border-white/40 bg-[#5f839b] px-8 py-4 text-base font-bold text-white shadow-xl shadow-[#263F52]/20 transition duration-300 hover:-translate-y-1 hover:bg-[#2d526f]"
          >
            Learn More
            <ArrowRight size={21} />
          </a>
        </div>

        {/* Students Image - Split into Multiple Frames */}
        <div className="mx-auto h-[390px] w-full max-w-[680px]  sm:h-[460px] lg:h-[500px]">
          <div className="grid h-full grid-cols-4 grid-rows-4 gap-2 sm:gap-3">
            {/* Image Frame 1 */}
            <div className="col-start-1 row-start-2 row-span-2 overflow-hidden rounded-2xl border border-white/70 shadow-lg sm:rounded-3xl">
              <img
                src={campus}
                alt="Campus building"
                className="h-full w-full object-cover object-left transition duration-500 hover:scale-110"
              />
            </div>

            {/* Image Frame 2 */}
            <div className="col-start-2 row-start-1 row-span-3 overflow-hidden rounded-2xl border border-white/70 shadow-lg sm:rounded-3xl">
              <img
                src={campus}
                alt="Campus building"
                className="h-full w-full object-cover object-center transition duration-500 hover:scale-110"
              />
            </div>

            {/* Image Frame 3 */}
            <div className="col-start-3 row-start-1 row-span-2 overflow-hidden rounded-2xl border border-white/70 shadow-lg sm:rounded-3xl">
              <img
                src={campus}
                alt="Campus building"
                className="h-full w-full object-cover object-right transition duration-500 hover:scale-110"
              />
            </div>

            {/* Image Frame 4 */}
            <div className="col-start-4 row-start-1 row-span-3 overflow-hidden rounded-2xl border border-white/70 shadow-lg sm:rounded-3xl">
              <img
                src={campus}
                alt="Campus building"
                className="h-full w-full object-cover object-center transition duration-500 hover:scale-110"
              />
            </div>

            {/* Image Frame 5 */}
            <div className="col-start-3 row-start-3 row-span-2 overflow-hidden rounded-2xl border border-white/70 shadow-lg sm:rounded-3xl">
              <img
                src={campus}
                alt="Campus building"
                className="h-full w-full object-cover object-bottom transition duration-500 hover:scale-110"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Features Cards */}
      <div className="relative mx-auto mt-16 grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <article
              key={feature.title}
              className="group rounded-3xl border border-white/80 bg-white/85 p-3 shadow-lg shadow-[#263F52]/10 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-[#5f839b] hover:shadow-2xl hover:shadow-[#263F52]/15"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#c4d8e7] bg-[#c4d8e7]">
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#2d526f]/95 text-white shadow-lg backdrop-blur-md">
                  <Icon size={20} />
                </div>
              </div>

              <div className="px-3 pb-3 pt-5">
                <h3 className="text-base font-extrabold text-[#263F52] transition group-hover:text-[#5f839b]">
                  {feature.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-5 text-[#2d526f]/80">
                  {feature.description}
                </p>

                <a
                  href="#contact"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#A68868] transition hover:text-[#2d526f]"
                >
                  Learn More
                  <ArrowRight size={15} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
