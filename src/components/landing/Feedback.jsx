import { useEffect, useState } from "react";
import person1 from "../../assets/Feedback.images/person1.jpg";
import person2 from "../../assets/Feedback.images/person2.jpg";
import person3 from "../../assets/Feedback.images/person3.jpg";
import person4 from "../../assets/Feedback.images/person4.jpg";
import person5 from "../../assets/Feedback.images/person5.jpg";
import person6 from "../../assets/Feedback.images/person6.jpg";
import person7 from "../../assets/Feedback.images/person7.jpg";
import person8 from "../../assets/Feedback.images/person8.jpg";
import person9 from "../../assets/Feedback.images/person9.jpg";
import person10 from "../../assets/Feedback.images/person10.jpg";
import person11 from "../../assets/Feedback.images/person11.jpg";
import person12 from "../../assets/Feedback.images/person12.jpg";
import person13 from "../../assets/Feedback.images/person13.jpg";
import { MessageCircle, Stars, Star, Send } from "lucide-react";
import {
  loadMessages,
  addMessage,
  MESSAGE_TYPES,
  MESSAGE_STATUSES,
} from "../../utils/communicationStorage";
export default function Feedback() {
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    const loadPublishedFeedbacks = () => {
      setMessages(loadMessages());
    };
    loadPublishedFeedbacks();
    window.addEventListener("communicationUpdated", loadPublishedFeedbacks);
    window.addEventListener("storage", loadPublishedFeedbacks);
    return () => {
      window.removeEventListener(
        "communicationUpdated",
        loadPublishedFeedbacks,
      );
      window.removeEventListener("storage", loadPublishedFeedbacks);
    };
  }, []);
  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = feedbackText.trim();
    if (!trimmedName || !trimmedMessage) {
      return;
    }
    const savedFeedback = addMessage({
      type: MESSAGE_TYPES.GENERAL_FEEDBACK,
      status: MESSAGE_STATUSES.PENDING,
      name: trimmedName,
      role,
      message: trimmedMessage,
      rating,
      subject: "General Feedback",
    });
    if (!savedFeedback) {
      alert("Sorry! Your feedback could not be submitted. Please try again.");
      return;
    }
    setName("");
    setRole("Student");
    setFeedbackText("");
    setRating(5);
    setSubmitted(true);
  }
  const feedbacks = [
    {
      icon: MessageCircle,
      description: "EduSphere has made student managenment so much easier!",
      title: "Sarah Mohammadi",
      role: "Student",
      image: person2,
      rate: Star,
    },
    {
      icon: MessageCircle,
      description: "An amazing platform with powerful features.",
      title: "Ahmad Karimi",
      role: "Instructor",
      image: person4,
      rate: Star,
    },
    {
      icon: MessageCircle,
      description: "An amazing platform with powerful features.",
      title: "Sadaf Rahimi",
      role: "Administrator",
      image: person12,
      rate: Star,
    },
  ];
  const publishedFeedbacks = messages
    .filter(
      (message) =>
        message.type === MESSAGE_TYPES.GENERAL_FEEDBACK &&
        message.status === MESSAGE_STATUSES.PUBLISHED,
    )
    .map((message) => ({
      id: message.id,
      icon: MessageCircle,
      description: message.message,
      title: message.name || "Anonymous",
      role: message.role || "User",
      rating: message.rating,
    }));
  const allFeedbacks = [...feedbacks, ...publishedFeedbacks];
  return (
    <section
      id="feedbacks"
      className="relative isolate w-full overflow-hidden bg-gradient-to-t from-[#c4d8e7]/60 via-[#f5f1e9] to-white px-5 py-16 sm:px-8 lg:px-12 scroll-mt-24"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-[#5f839b]/10 blur-[120px]" />
        <div className="absolute right-[-10%] top-[30%] h-[450px] w-[450px] rounded-full bg-[#A68868]/10 blur-[120px]" />
      </div>
      {/* Silk waves background */}
      <svg
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1440 1100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Blue silk gradient */}
          <linearGradient
            id="feedbackSilkBlue"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#c4d8e7" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#5f839b" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#263F52" stopOpacity="0.9" />
          </linearGradient>
          {/* Golden silk gradient */}
          <linearGradient
            id="feedbackSilkGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#A68868" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#A68868" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#A68868" stopOpacity="0.08" />
          </linearGradient>
          {/* White silk gradient */}
          <linearGradient
            id="feedbackSilkWhite"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.05" />
            <stop offset="100%" stopColor="white" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {/* Main blue wave */}
        <path
          d="M-100 180 C250 450 450 50 780 260 S1200 500 1540 150 L1540 390 C1200 700 1050 450 750 450 S250 700 -100 390 Z"
          fill="url(#feedbackSilkBlue)"
        />
        {/* White silk wave */}
        <path
          d="M-100 270 C250 530 470 160 790 350 S1200 600 1540 280"
          fill="none"
          stroke="url(#feedbackSilkWhite)"
          strokeWidth="90"
          opacity="0.8"
        />
        {/* Golden ribbon */}
        <path
          d="M-100 295 C250 555 470 185 790 375 S1200 625 1540 305"
          fill="none"
          stroke="url(#feedbackSilkGold)"
          strokeWidth="3"
        />
        {/* Lower blue wave */}
        <path
          d="M-100 750 C250 550 500 950 800 760 S1200 650 1540 850"
          fill="none"
          stroke="url(#feedbackSilkBlue)"
          strokeWidth="110"
          opacity="0.25"
        />
        {/* Fine wave contours */}
        <path
          d="M-100 780 C250 580 500 980 800 790 S1200 680 1540 880"
          fill="none"
          stroke="#5f839b"
          strokeWidth="1.5"
          opacity="0.2"
        />
        <path
          d="M-100 810 C250 610 500 1010 800 820 S1200 710 1540 910"
          fill="none"
          stroke="#A68868"
          strokeWidth="1"
          opacity="0.25"
        />
      </svg>
      {/* Main Content */}
      <div className="relative z-10 mx-auto max-w-[1400px] rounded-[40px] bg-white px-5 py-10 shadow-[0_10px_40px_rgba(11,31,73,0.08)] sm:px-8 lg:px-10 lg:py-12">
        <div className="mx-auto mb-10 w-full max-w-[1400px]">
          <h2 className="mt-1 mb-18 text-center text-3xl font-black leading-tight tracking-tight text-[#0b1f49] sm:text-4xl">
            Feedbacks
          </h2>
        </div>
        {/* Members Image - Split into Multiple Frames */}
        <div className="mx-auto h-[220px] w-full max-w-[1200px] sm:h-[260px] lg:h-[280px]">
          <div className="grid h-full grid-cols-13 grid-rows-4 gap-2 sm:gap-3">
            <div className="col-start-1 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person1}
                alt="person 1"
                className="h-full w-full object-cover object-left"
              />
            </div>
            <div className="col-start-2 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person2}
                alt="person 2"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-3 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person3}
                alt="person 3"
                className="h-full w-full object-cover object-right"
              />
            </div>
            <div className="col-start-4 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person4}
                alt="person 4"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-5 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person5}
                alt="person 5"
                className="h-full w-full object-cover object-bottom"
              />
            </div>
            <div className="col-start-6 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person6}
                alt="person 6"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-7 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person7}
                alt="person 7"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-8 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person8}
                alt="person 8"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-9 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person9}
                alt="person 9"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-10 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person10}
                alt="person 10"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-11 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person11}
                alt="person 11"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-12 row-start-1 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person12}
                alt="person 12"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="col-start-13 row-start-2 row-span-2 overflow-hidden rounded-xl shadow-md sm:rounded-2xl">
              <img
                src={person13}
                alt="person 13"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
        {/* Feedback Text */}
        <div className="mx-auto mt-8 max-w-[750px] text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-5 py-2 text-sm font-bold text-[#0953CB] shadow-sm">
            <Stars size={19} fill="currentColor" />
            Testimonials
          </div>
          <h2 className="mb-3 text-3xl font-black leading-tight tracking-tight text-[#0b1f49] sm:text-4xl lg:text-[48px]">
            What Our Users Say
          </h2>
          <p className="mx-auto max-w-[650px] text-sm font-medium leading-7 text-[#17366f] sm:text-lg">
            Trusted by educators and students around the world.
          </p>
        </div>
        {/* Feedbacks Cards */}
        <div className="mx-auto mt-9 grid max-w-[1200px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allFeedbacks.map((feedback, index) => {
            const Icon = feedback.icon;
            const Rate = feedback.rate;
            return (
              <article
                key={feedback.id || feedback.title + index}
                className="group rounded-[28px] border border-slate-100 bg-white p-6 shadow-[0_5px_20px_rgba(11,31,73,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b1f49] text-white shadow-lg">
                    <Icon size={20} />
                  </div>
                  <p className="pt-1 text-sm font-medium leading-6 text-[#0b1f49]">
                    "{feedback.description}"
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-xl font-bold text-[#0b1f49]">
                    {feedback.image ? (
                      <img
                        src={feedback.image}
                        alt={feedback.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      feedback.title.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-[#0b1f49]">
                      {feedback.title}
                    </h3>
                    <h4 className="mt-1 text-sm font-medium text-slate-500">
                      {feedback.role}
                    </h4>
                    {Rate && (
                      <div className="mt-2 flex gap-1 text-yellow-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Rate key={star} size={17} fill="currentColor" />
                        ))}
                      </div>
                    )}
                    {Number.isFinite(Number(feedback.rating)) &&
                      feedback.rating >= 1 &&
                      feedback.rating <= 5 && (
                        <div className="mt-2 flex gap-1 text-yellow-400">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={17}
                              fill={
                                star <= feedback.rating
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {/* Submit Feedback Form */}
        <div className="mx-auto mt-16 max-w-[850px] rounded-[28px] border border-blue-100 bg-[#fbfcff] p-6 shadow-lg sm:p-9">
          <div className="mb-7 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-[#0953CB]">
              <MessageCircle size={18} />
              Share Your Experience
            </div>
            <h2 className="text-2xl font-black text-[#0b1f49] sm:text-3xl">
              Leave Your Feedback
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Your opinion helps us improve EduSphere.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#0b1f49]">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  required
                  maxLength={80}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#527bb9] focus:ring-4 focus:ring-blue-100"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-[#0b1f49]">
                  Your Role
                </label>
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#527bb9] focus:ring-4 focus:ring-blue-100"
                >
                  <option value="Student">Student</option>
                  <option value="Instructor">Instructor</option>
                  <option value="Administrator">Administrator</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-3 block text-sm font-bold text-[#0b1f49]">
                Your Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    aria-pressed={rating === star}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={30}
                      className={
                        star <= rating ? "text-yellow-400" : "text-slate-300"
                      }
                      fill={star <= rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-semibold text-slate-600">
                  {rating}/5
                </span>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-[#0b1f49]">
                Your Feedback
              </label>
              <textarea
                value={feedbackText}
                onChange={(event) => setFeedbackText(event.target.value)}
                placeholder="Write your experience with EduSphere..."
                rows={5}
                required
                maxLength={1000}
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#527bb9] focus:ring-4 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {feedbackText.length}/1000
              </p>
            </div>
            {submitted && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
                Thank you! Your feedback has been submitted successfully. It
                will appear after admin approval.
              </div>
            )}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0b1f49] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#17366f] hover:-translate-y-0.5"
            >
              <Send size={17} />
              Submit Feedback
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
