import React from "react";
import { FaLinkedin, FaYoutube, FaFacebook } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function SignUp() {
  return (
    <footer className="w-full min-h-[300px] bg-[#082050] text-white px-9 py-12 flex items-start">
      {" "}
      <div className="grid w-full grid-cols-2 gap-y-8 lg:grid-cols-[2.7fr_1fr_1.1fr_1.5fr_1.5fr] lg:gap-y-0">
        {/* Logo & Description */}
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <img
              src="/logo-images/logo1.png"
              alt="EduSphere Logo"
              className="w-[90px] h-[85px]  ml-5 shrink-0"
            />

            <div className="flex flex-col">
              <h2 className="text-[25px] font-bold leading-6 text-white">
                EduSphere
              </h2>

              <p className="text-[15px] text-gray-300 mt-0.5">
                Smart Education Platform
              </p>
            </div>
          </div>

          <p className="mt-4 text-[13px] leading-[19px] ml-10 text-gray-300">
            Empowering education with intelligent solutions
            <br />
            for a brighter future.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Quick Links</h3>

          <ul className="space-y-[5px] mt-4 text-[12px] text-gray-300">
            <li>
              <a href="/#home" className="hover:text-white">
                Home
              </a>
            </li>
            <li>
              <a href="/#feature" className="hover:text-white">
                Features
              </a>
            </li>
            <li>
              <a href="/#about" className="hover:text-white">
                About
              </a>
            </li>
            <li>
              <a href="/#feedbacks" className="hover:text-white">
                Feedback
              </a>
            </li>
            <li>
              <a href="/#contact" className="hover:text-white">
                Contact
              </a>
            </li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Resources</h3>

          <ul className="space-y-[5px] text-[12px] mt-4 text-gray-300">
            <li>
              <a href="/documentation" className="hover:text-white">
                Documentation
              </a>
            </li>
            <li>
              <a href="/help" className="hover:text-white">
                Help Center
              </a>
            </li>
            <li>
              <a href="/faq" className="hover:text-white">
                FAQ
              </a>
            </li>
            <li>
              <a href="/blog" className="hover:text-white">
                Blog
              </a>
            </li>
          </ul>
        </div>

        {/* Follow Us */}
        <div>
          <h3 className="mt-3 text-[13px] font-semibold">Follow Us</h3>

          <div className="flex items-center gap-2.5 mt-4">
            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white hover:bg-white hover:text-[#082050] transition"
            >
              <FaFacebook size={16} />
            </a>

            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white hover:bg-white hover:text-[#082050] transition"
            >
              <FaXTwitter size={15} />
            </a>

            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white hover:bg-white hover:text-[#082050] transition"
            >
              <FaLinkedin size={16} />
            </a>

            <a
              href="#"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white hover:bg-white hover:text-[#082050] transition"
            >
              <FaYoutube size={16} />
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="col-span-2 flex flex-col items-start text-[10px] text-gray-300 lg:col-span-1 lg:items-end lg:pt-[28px]">
          <p className="whitespace-nowrap">
            © 2025 EduSphere. All rights reserved.
          </p>

          <div className="mt-2 flex gap-2 whitespace-nowrap">
            <a href="/privacy" className="hover:text-white">
              Privacy Policy
            </a>

            <span>|</span>

            <a href="/terms" className="hover:text-white">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
