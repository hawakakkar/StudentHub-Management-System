import image from "../../assets/About-images/image.jpg";
import image2 from "../../assets/About-images/image2.jpg";

import {
  CheckCircle2,
  GraduationCap,
  Users,
  BookOpen,
  Stars,
  ChartNoAxesColumnIncreasing,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

const benefits = [
  "Advanced AI-powered analytics",
  "Easy-to-use and responsive design",
  "Secure and reliable platform",
];

const statistics = [
  { number: "50K+", label: "Students Enrolled", icon: GraduationCap },
  { number: "5K+", label: "Active Teachers", icon: Users },
  { number: "1K+", label: "Courses Available", icon: BookOpen },
  { number: "4.9/5", label: "User Rating", icon: Stars },
];

const features = [
  {
    name: "Manage Students",
    label: "Handle student data effortlessy",
    icon: Users,
  },
  {
    name: "Track Progress",
    label: "Monitor performance in real-time",
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    name: "Automate Process",
    label: "Simplify administrative tasks",
    icon: CalendarDays,
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative isolate min-h-screen overflow-hidden bg-[#f5f1e9] px-5 pb-20 pt-24 text-[#263F52] lg:px-8 lg:pt-28"
    >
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

      {/* About Title */}
      <div className="relative mx-auto w-full max-w-[1400px]">
        <h2 className="mb-3 mt-19 text-center text-3xl font-black leading-tight tracking-tight text-[#263F52] sm:text-4xl">
          About Us
        </h2>

        <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-gradient-to-r from-[#5f839b] via-[#A68868] to-[#263F52]" />
      </div>

      {/* Main About Card */}
      <div className="relative mx-auto mt-25 grid min-h-[350px] w-full max-w-[1400px] grid-cols-1 items-center gap-8 rounded-[35px] border border-white/70 bg-white/65 p-6 shadow-xl shadow-[#263F52]/10 backdrop-blur-xl lg:grid-cols-[1.15fr_0.85fr_0.65fr] lg:gap-7 lg:p-7">
        <img
          src={image}
          alt="Students studying together"
          className="h-[340px] w-full rounded-[25px] border border-white/70 object-cover shadow-xl shadow-[#263F52]/15 sm:h-[300px] lg:col-start-1 lg:row-start-1 lg:row-span-4 lg:h-[340px]"
        />

        {/* About Text */}
        <div className="w-full lg:contents">
          <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-full border border-[#5f839b]/30 bg-[#5f839b] px-4 py-2 text-xs font-bold text-white shadow-md lg:col-start-2 lg:row-start-1 lg:justify-self-start">
            <Stars size={15} fill="currentColor" />
            About EduSphere
          </span>

          <h2 className="mt-5 text-3xl font-black leading-tight text-[#263F52] lg:col-start-2 lg:row-start-2 lg:mt-0 lg:text-[28px] lg:leading-[1.15]">
            Building a Smarter Education Tomorrow
          </h2>

          <p className="mt-5 text-sm leading-6 text-[#2d526f]/90 lg:col-start-2 lg:row-start-3 lg:mt-0 lg:text-[13px] lg:leading-[1.5]">
            EduSphere is a modern and intelligent platform designed to simplify
            academic management and enhance the learning experience for
            students, teachers and administrators.
          </p>

          <ul className="mt-6 space-y-2 lg:col-start-2 lg:row-start-4 lg:mt-0">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-2 text-sm font-medium text-[#263F52] lg:text-[13px]"
              >
                <CheckCircle2
                  size={18}
                  className="shrink-0 fill-[#5f839b] text-white"
                />
                {benefit}
              </li>
            ))}
          </ul>

          {/* Statistics Cards */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:col-start-3 lg:row-start-1 lg:row-span-4 lg:mt-0 lg:grid-cols-1 lg:content-center lg:gap-2 lg:border-l-2 lg:border-[#A68868]/60 lg:py-1 lg:pl-6">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex min-h-[70px] items-center gap-3 rounded-2xl border border-white bg-white/80 px-3 py-2 shadow-md shadow-[#263F52]/5 transition duration-300 hover:-translate-y-1 hover:border-[#5f839b]/50 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c4d8e7]/70 text-[#2d526f] shadow-sm">
                    <Icon size={25} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-xl font-black text-[#263F52]">
                      {item.number}
                    </h3>

                    <p className="text-[11px] leading-tight text-[#2d526f]/75">
                      {item.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Student Management Card */}
      <div className="relative mx-auto mt-6 grid min-h-[290px] w-full max-w-[1400px] grid-cols-1 items-center gap-8 overflow-hidden rounded-[35px] border border-white/15 bg-gradient-to-br from-[#263F52] via-[#2d526f] to-[#263F52] p-7 shadow-2xl shadow-[#263F52]/20 lg:grid-cols-[0.95fr_1.05fr_1.2fr] lg:gap-7 lg:p-8">
        {/* Decorative Background */}
        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#A68868]/30" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#5f839b]/20 blur-3xl" />

        {/* About Text */}
        <div className="relative z-10 w-full lg:contents">
          <h2 className="text-3xl font-black leading-tight text-white lg:col-start-1 lg:row-start-1 lg:mt-0 lg:text-[32px] lg:leading-tight">
            Student Management{" "}
            <span className="block bg-gradient-to-r from-[#c4d8e7] via-white to-[#A68868] bg-clip-text text-4xl font-black text-transparent">
              Systems
            </span>
          </h2>

          <p className="mt-5 text-sm leading-6 text-white/80 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:text-[13px] lg:leading-5">
            EduSphere is a modern and intelligent platform designed to simplify
            academic management and enhance the learning experience for
            students, teachers and administrators.
          </p>

          <a
            href="#about"
            className="mt-2 inline-flex w-fit items-center justify-center gap-2 rounded-full border border-white/30 bg-white px-4 py-2 text-sm font-bold text-[#263F52] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#c4d8e7] lg:col-start-1"
          >
            Discover More
            <ArrowRight size={21} />
          </a>

          <img
            src={image2}
            alt="Students studying together"
            className="h-[250px] w-full rounded-[25px] border border-white/30 object-cover shadow-xl sm:h-[300px] lg:col-start-3 lg:row-span-3 lg:row-start-1 lg:h-[235px] lg:min-h-[235px]"
          />

          {/* Features Cards */}
          <div className="mt-8 grid grid-cols-1 gap-5 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:grid-cols-1 lg:content-center lg:gap-5 lg:border-l-2 lg:border-[#A68868]/60 lg:py-2 lg:pl-7">
            {features.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-sm backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#A68868]/60 hover:bg-white/15"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#5f839b] text-white shadow-md">
                    <Icon size={25} />
                  </div>

                  <div>
                    <h3 className="text-base font-black text-white">
                      {item.name}
                    </h3>

                    <p className="text-[12px] text-[#c4d8e7]">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
