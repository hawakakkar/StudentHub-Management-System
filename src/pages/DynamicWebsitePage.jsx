import React from "react";
import { useLocation, Link } from "react-router-dom";
import Navbar from "../components/landing/Navbar";
import {
  DEFAULT_PAGES,
  PAGES_KEY,
  readWebsiteData,
} from "../components/admin/website/websiteStorage";
import { ArrowLeft } from "lucide-react";

const DynamicWebsitePage = () => {
  const { pathname } = useLocation();
  const pages = readWebsiteData(PAGES_KEY, DEFAULT_PAGES);
  const current = pages.find(
    (p) => p.url === pathname && p.status === "Published",
  );

  if (!current) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F8FC] p-6 text-center">
        <h1 className="text-2xl font-bold text-[#071739]">
          404 - Page Not Found
        </h1>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#5f839b] px-5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F8FC]">
      <Navbar />
      <div className="mx-auto mt-16 max-w-4xl rounded-3xl border border-[#E9E9E5] bg-white p-8 shadow-sm">
        <span className="rounded-full bg-[#EAF0F2] px-3 py-1 text-xs font-semibold text-[#345A70]">
          {current.menu}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#071739]">
          {current.title}
        </h1>
        <p className="mt-1 text-xs text-[#71808B]">
          Last updated: {current.lastUpdated}
        </p>
        <p className="mt-6 text-sm leading-relaxed text-[#486382]">
          {current.content}
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#5f839b] px-5 py-2 text-xs font-semibold text-white hover:bg-[#263F52]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
};

export default DynamicWebsitePage;
