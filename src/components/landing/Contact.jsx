import { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Send,
  ArrowRight,
  ChevronDown,
  Stars,
} from "lucide-react";
import image1 from "../../assets/Contact-images/image1.jpg";
import { addMessage, MESSAGE_TYPES } from "../../utils/communicationStorage";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = formData.get("name")?.toString().trim() || "";
    const email = formData.get("email")?.toString().trim() || "";
    const subject = formData.get("subject")?.toString().trim() || "";
    const message = formData.get("message")?.toString().trim() || "";

    if (!message) return;

    const savedMessage = addMessage({
      type: MESSAGE_TYPES.CONTACT,
      name,
      email,
      subject,
      message,
      status: "pending",
      replies: [],
      emailDelivery: {
        status: "not_sent",
        sentAt: null,
        error: null,
      },
    });

    if (!savedMessage) {
      alert("Sorry! Your message could not be saved. Please try again.");
      return;
    }

    setSubmitted(true);
    form.reset();
  }

  return (
    <div className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#f5f1e9] to-[#c4d8e7]/60">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[8%] h-[450px] w-[450px] rounded-full bg-[#5f839b]/10 blur-[120px]" />
        <div className="absolute right-[-10%] top-[35%] h-[450px] w-[450px] rounded-full bg-[#A68868]/10 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[30%] h-[400px] w-[500px] rounded-full bg-[#263F52]/10 blur-[120px]" />
      </div>

      {/* Contact ending silk waves */}
      <svg
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1440 1500"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="contactSilkBlue"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#c4d8e7" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#5f839b" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#263F52" stopOpacity="0.9" />
          </linearGradient>

          <linearGradient
            id="contactSilkGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#A68868" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#A68868" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#A68868" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient
            id="contactSilkWhite"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.05" />
            <stop offset="100%" stopColor="white" stopOpacity="0.95" />
          </linearGradient>

          <linearGradient id="contactEnding" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c4d8e7" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#263F52" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        {/* Upper decorative wave */}
        <path
          d="M-100 100 C250 330 450 -30 780 170 S1200 380 1540 90 L1540 260 C1200 520 1050 340 750 340 S250 520 -100 270 Z"
          fill="url(#contactSilkBlue)"
        />

        {/* Upper white wave */}
        <path
          d="M-100 160 C250 390 470 70 790 250 S1200 450 1540 180"
          fill="none"
          stroke="url(#contactSilkWhite)"
          strokeWidth="75"
          opacity="0.7"
        />

        {/* Upper golden detail */}
        <path
          d="M-100 185 C250 415 470 95 790 275 S1200 475 1540 205"
          fill="none"
          stroke="url(#contactSilkGold)"
          strokeWidth="3"
        />

        {/* Final deep blue closing wave */}
        <path
          d="M-100 1200 C180 1050 390 1390 690 1220 S1120 1080 1540 1260 L1540 1500 L-100 1500 Z"
          fill="url(#contactEnding)"
        />

        {/* Final white silk curve */}
        <path
          d="M-100 1240 C180 1090 390 1430 690 1260 S1120 1120 1540 1300"
          fill="none"
          stroke="url(#contactSilkWhite)"
          strokeWidth="85"
          opacity="0.65"
        />

        {/* Final golden ribbon */}
        <path
          d="M-100 1270 C180 1120 390 1460 690 1290 S1120 1150 1540 1330"
          fill="none"
          stroke="url(#contactSilkGold)"
          strokeWidth="3"
        />

        {/* Fine closing contours */}
        <path
          d="M-100 1320 C180 1170 390 1510 690 1340 S1120 1200 1540 1380"
          fill="none"
          stroke="#5f839b"
          strokeWidth="1.5"
          opacity="0.35"
        />

        <path
          d="M-100 1350 C180 1200 390 1540 690 1370 S1120 1230 1540 1410"
          fill="none"
          stroke="#A68868"
          strokeWidth="1"
          opacity="0.35"
        />
      </svg>

      {/* Contact Section */}
      <section id="contact" className="relative px-3 py-10 sm:px-4 lg:px-14">
        <div className="mx-auto max-w-[1400px] rounded-[40px] bg-[#f5f1e9] px-5 py-10 shadow-[0_10px_40px_rgba(38,63,82,0.10)] sm:px-8 lg:px-10 lg:py-12">
          <div className="mx-auto mb-10 w-full max-w-[1400px]">
            <h2 className="mt-5 text-center text-3xl font-black leading-tight tracking-tight text-[#263F52] sm:text-4xl">
              Contact Us
            </h2>
          </div>

          <div className="mx-auto grid w-full max-w-[1500px] grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {/* Contact Information */}
            <div className="flex h-full min-h-[320px] flex-col rounded-2xl border border-[#c4d8e7] bg-white/90 p-4 shadow-lg">
              <div className="mt-2 ml-2 mb-3 inline-flex items-center gap-2 rounded-full border border-[#c4d8e7] bg-[#c4d8e7]/30 px-3 py-1.5 text-xs font-semibold text-[#2d526f]">
                <Stars size={17} />
                Get in Touch
              </div>

              <h2 className="ml-2 mb-2 text-lg font-black text-[#263F52]">
                We'd Love to Hear from You
              </h2>

              <p className="ml-2 mb-4 text-xs leading-5 text-[#5f839b]">
                Have a question or need support? Our team is here to help you.
              </p>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7]/40 text-[#2d526f]">
                    <Phone size={16} />
                  </div>
                  <div>
                    <h1 className="text-xs font-bold text-[#263F52]">
                      +93 79 2126 795
                    </h1>
                    <p className="text-[11px] text-[#5f839b]">
                      Mon-Fri, 9AM-5PM
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7]/40 text-[#2d526f]">
                    <Mail size={16} />
                  </div>
                  <div>
                    <h1 className="text-xs font-bold text-[#263F52]">
                      info@edusphere.com
                    </h1>
                    <p className="text-[11px] text-[#5f839b]">
                      We reply within 24 hrs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7]/40 text-[#2d526f]">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <h1 className="text-xs font-bold text-[#263F52]">
                      Kabul, Afghanistan
                    </h1>
                    <p className="text-[11px] text-[#5f839b]">
                      Our Office Location
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <form
              onSubmit={handleSubmit}
              className="flex h-full min-h-[360px] w-full flex-col rounded-2xl border border-[#c4d8e7] bg-white/90 p-5 shadow-lg"
            >
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                className="mb-2.5 block w-full min-w-0 rounded-xl border border-[#c4d8e7] px-4 py-3 text-left text-sm text-[#263F52] outline-none transition placeholder:text-left placeholder:text-[#5f839b] focus:border-[#5f839b] focus:ring-4 focus:ring-[#c4d8e7]/50"
              />

              <input
                type="email"
                name="email"
                placeholder="Your Email"
                className="mb-2.5 block w-full min-w-0 rounded-xl border border-[#c4d8e7]  px-4 py-3 text-left text-sm text-[#263F52] outline-none transition placeholder:text-left placeholder:text-[#5f839b] focus:border-[#5f839b] focus:ring-4 focus:ring-[#c4d8e7]/50"
              />

              <div className="relative mb-2.5 w-full">
                <select
                  name="subject"
                  defaultValue=""
                  dir="ltr"
                  style={{
                    textAlign: "left",
                    textAlignLast: "left",
                  }}
                  className="block w-full appearance-none rounded-xl border border-[#c4d8e7]  px-4 py-3 pr-10 text-left text-sm text-[#263F52] outline-none focus:border-[#5f839b] focus:ring-4 focus:ring-[#c4d8e7]/50"
                >
                  <option value="" disabled>
                    Select Subject
                  </option>
                  <option>General Question</option>
                  <option>Technical Support</option>
                  <option>Partnership</option>
                </select>

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#263F52]">
                  <ChevronDown size={17} />
                </span>
              </div>

              <textarea
                name="message"
                required
                rows="3"
                placeholder="Your Message..."
                className="mb-3 block w-full min-w-0 resize-none rounded-xl border border-[#c4d8e7] px-4 py-3 text-left text-sm text-[#263F52] outline-none transition placeholder:text-left placeholder:text-[#5f839b] focus:border-[#5f839b] focus:ring-4 focus:ring-[#c4d8e7]/50"
              />

              {submitted && (
                <p className="mb-3 w-full rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/30 p-2.5 text-center text-xs text-[#263F52]">
                  Thank you! Your message has been received.
                </p>
              )}

              <button
                type="submit"
                className="mt-auto flex w-full items-center justify-center gap-3 rounded-full bg-[#263F52] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2d526f]"
              >
                <Send size={16} />
                <span>Send Message</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Third Card - Background Image */}
            <div
              className="relative flex h-full min-h-[320px] flex-col justify-start overflow-hidden rounded-2xl bg-cover bg-center p-4 text-white shadow-lg"
              style={{
                backgroundImage: `url(${image1})`,
              }}
            >
              <div className="relative z-10 max-w-[230px]">
                <h2 className="ml-2 mt-5 text-lg font-black leading-tight">
                  Let's Build a Smarter Education Together
                </h2>

                <p className="ml-2 mt-3 text-xs leading-5 text-blue-50">
                  Join thousands of students and educators using EduSphere
                </p>

                <a
                  href="/signup"
                  className="mt-6 ml-2 inline-flex items-center gap-2 rounded-full bg-[#f5f1e9] px-5 py-2.5 text-xs font-bold text-[#263F52] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#c4d8e7]"
                >
                  Get Started
                  <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Banner */}
      <section className="relative z-10 px-3 pb-10 sm:px-4 lg:px-15">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#263F52] to-[#2d526f] p-5 text-white shadow-xl md:flex-row md:px-8">
          <div>
            <h2 className="text-lg font-black">
              Ready to Transform Education?
            </h2>

            <p className="mt-2 text-xs text-[#c4d8e7]">
              Join EduSphere today and experience the future of smart education.
            </p>
          </div>

          <a
            href="/pages/signup"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f5f1e9] px-6 py-2.5 text-xs font-bold text-[#263F52] transition hover:bg-[#c4d8e7]"
          >
            Sign Up Free
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
    </div>
  );
}
