import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaLinkedin, FaYoutube, FaFacebook } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import {
  DEFAULT_MENUS,
  DEFAULT_PAGES,
  DEFAULT_SITE_SETTINGS,
  MENUS_KEY,
  PAGES_KEY,
  SITE_SETTINGS_KEY,
  readWebsiteData,
} from "../admin/website/websiteStorage";

export default function Footer() {
  const [quickLinks, setQuickLinks] = useState([]);
  const [footerLinks, setFooterLinks] = useState([]);
  const [siteInfo, setSiteInfo] = useState(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const syncFooter = () => {
      const menus = readWebsiteData(MENUS_KEY, DEFAULT_MENUS);
      const pages = readWebsiteData(PAGES_KEY, DEFAULT_PAGES);
      const info = readWebsiteData(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);

      const activeMenuNames = menus
        .filter((m) => m.status === "Active")
        .map((m) => m.name);

      setQuickLinks(
        pages.filter(
          (p) =>
            p.status === "Published" &&
            p.menu === "Main Menu" &&
            activeMenuNames.includes("Main Menu"),
        ),
      );

      setFooterLinks(
        pages.filter(
          (p) =>
            p.status === "Published" &&
            p.menu === "Footer Menu" &&
            activeMenuNames.includes("Footer Menu"),
        ),
      );

      setSiteInfo(info);
    };

    syncFooter();
    window.addEventListener("storage", syncFooter);
    window.addEventListener("websiteContentChange", syncFooter);

    return () => {
      window.removeEventListener("storage", syncFooter);
      window.removeEventListener("websiteContentChange", syncFooter);
    };
  }, []);

  const renderLink = (item) => {
    if (item.url.startsWith("#")) {
      return (
        <a href={`/${item.url}`} className="hover:text-white">
          {item.title}
        </a>
      );
    }
    return (
      <Link to={item.url} className="hover:text-white">
        {item.title}
      </Link>
    );
  };

  return (
    <footer className="relative isolate flex min-h-[300px] w-full items-start overflow-hidden bg-gradient-to-br from-[#263F52] via-[#2d526f] to-[#263F52] px-9 py-12 text-white">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-10%] top-[10%] h-[300px] w-[400px] rounded-full bg-[#5f839b]/20 blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[350px] w-[450px] rounded-full bg-[#c4d8e7]/10 blur-[110px]" />

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="footerWaveBlue"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#5f839b" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#c4d8e7" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#263F52" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient
              id="footerWaveGold"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#A68868" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#A68868" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#A68868" stopOpacity="0.05" />
            </linearGradient>

            <linearGradient
              id="footerWaveWhite"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#c4d8e7" stopOpacity="0.05" />
              <stop offset="50%" stopColor="white" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#c4d8e7" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <path
            d="M-100 0 C180 120 350 -40 650 65 S1150 150 1540 20 L1540 0 Z"
            fill="url(#footerWaveBlue)"
          />
          <path
            d="M-100 5 C180 125 350 -35 650 70 S1150 155 1540 25"
            fill="none"
            stroke="url(#footerWaveWhite)"
            strokeWidth="3"
          />
          <path
            d="M-100 25 C180 145 350 -15 650 90 S1150 175 1540 45"
            fill="none"
            stroke="url(#footerWaveGold)"
            strokeWidth="2"
          />
          <path
            d="M-100 390 C200 300 400 480 700 390 S1200 300 1540 410 L1540 550 L-100 550 Z"
            fill="url(#footerWaveBlue)"
          />
          <path
            d="M-100 390 C200 300 400 480 700 390 S1200 300 1540 410"
            fill="none"
            stroke="url(#footerWaveWhite)"
            strokeWidth="45"
            opacity="0.35"
          />
          <path
            d="M-100 405 C200 315 400 495 700 405 S1200 315 1540 425"
            fill="none"
            stroke="url(#footerWaveGold)"
            strokeWidth="2"
          />
        </svg>
      </div>

      <div className="grid w-full grid-cols-2 gap-y-8 lg:grid-cols-[2.7fr_1fr_1.1fr_1.5fr_1.5fr] lg:gap-y-0">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <img
              src="/logo-images/logo1.png"
              alt="EduSphere Logo"
              className="ml-5 h-[85px] w-[90px] shrink-0"
            />

            <div className="flex flex-col">
              <h2 className="text-[25px] font-bold leading-6 text-white">
                {siteInfo.siteTitle || "EduSphere"}
              </h2>

              <p className="mt-0.5 text-[15px] text-gray-300">
                {siteInfo.tagline || "Smart Education Platform"}
              </p>
            </div>
          </div>

          <p className="ml-10 mt-4 text-[13px] leading-[19px] text-gray-300">
            Empowering education with intelligent solutions
            <br />
            for a brighter future.
          </p>
        </div>

        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-[5px] text-[12px] text-gray-300">
            {quickLinks.map((item) => (
              <li key={item.id}>{renderLink(item)}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Resources</h3>
          <ul className="mt-4 space-y-[5px] text-[12px] text-gray-300">
            {footerLinks.map((item) => (
              <li key={item.id}>{renderLink(item)}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Follow Us</h3>
          <div className="mt-4 flex items-center gap-2.5">
            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white transition hover:bg-white hover:text-[#082050]"
            >
              <FaFacebook size={16} />
            </a>
            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white transition hover:bg-white hover:text-[#082050]"
            >
              <FaXTwitter size={15} />
            </a>
            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white transition hover:bg-white hover:text-[#082050]"
            >
              <FaLinkedin size={16} />
            </a>
            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white transition hover:bg-white hover:text-[#082050]"
            >
              <FaYoutube size={16} />
            </a>
          </div>
        </div>

        <div className="col-span-2 flex flex-col items-start text-[10px] text-gray-300 lg:col-span-1 lg:items-end lg:pt-[28px]">
          <p className="whitespace-nowrap">
            © 2025 {siteInfo.siteTitle || "EduSphere"}. All rights reserved.
          </p>

          <div className="mt-2 flex gap-2 whitespace-nowrap">
            <Link to="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <span>|</span>
            <Link to="/terms" className="hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
