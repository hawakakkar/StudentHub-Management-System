import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ADS_KEY,
  DEFAULT_ADS,
  loadItems,
  saveItems,
} from "../admin/website/slidersStorage";
import {
  Megaphone,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

export default function LandingAdsBanner() {
  const navigate = useNavigate();
  const [bannerAds, setBannerAds] = useState([]);
  const [sidebarAds, setSidebarAds] = useState([]);
  const [popupAds, setPopupAds] = useState([]);

  const [bannerIndex, setBannerIndex] = useState(0);
  const [sidebarIndex, setSidebarIndex] = useState(0);
  const [popupIndex, setPopupIndex] = useState(0);

  const [hideBanner, setHideBanner] = useState(false);
  const [hideSidebar, setHideSidebar] = useState(false);
  const [hidePopup, setHidePopup] = useState(false);

  useEffect(() => {
    const syncAds = () => {
      const allAds = loadItems(ADS_KEY, DEFAULT_ADS).filter(
        (a) => a.status === "Active",
      );

      setBannerAds(allAds.filter((a) => a.type === "Banner Ads"));
      setSidebarAds(allAds.filter((a) => a.type === "Sidebar Ads"));
      setPopupAds(allAds.filter((a) => a.type === "Popup Ads"));
      setBannerIndex(0);
      setSidebarIndex(0);
      setPopupIndex(0);
    };

    syncAds();
    window.addEventListener("storage", syncAds);
    window.addEventListener("websiteSlidersChange", syncAds);

    return () => {
      window.removeEventListener("storage", syncAds);
      window.removeEventListener("websiteSlidersChange", syncAds);
    };
  }, []);

  const handleAdClick = (ad) => {
    const allAds = loadItems(ADS_KEY, DEFAULT_ADS);
    const updated = allAds.map((item) =>
      item.id === ad.id
        ? {
            ...item,
            clicks: Number(item.clicks || 0) + 1,
            views: Number(item.views || 0) + 1,
          }
        : item,
    );
    saveItems(ADS_KEY, updated);
    navigate("/pages/signup");
  };

  const activeBanner = bannerAds[bannerIndex] || null;
  const activeSidebar = sidebarAds[sidebarIndex] || null;
  const activePopup = popupAds[popupIndex] || null;

  return (
    <>
      {activeBanner && !hideBanner && (
        <div className="relative z-50 bg-[#263F52] px-4 py-2 text-white">
          <div className="mx-auto flex max-w-[1450px] items-center justify-center gap-3 text-xs">
            {bannerAds.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setBannerIndex(
                    (prev) => (prev - 1 + bannerAds.length) % bannerAds.length,
                  )
                }
                className="rounded-full p-0.5 hover:bg-white/15"
              >
                <ChevronLeft size={14} />
              </button>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5f839b] px-2.5 py-0.5 text-[10px] font-bold">
              <Megaphone size={12} />
              Announcement
            </span>

            <span className="font-medium">{activeBanner.title}</span>

            <button
              type="button"
              onClick={() => handleAdClick(activeBanner)}
              className="inline-flex items-center gap-1 font-bold text-[#E3C39D] underline hover:text-white"
            >
              Join Now <ArrowRight size={13} />
            </button>

            {bannerAds.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setBannerIndex((prev) => (prev + 1) % bannerAds.length)
                }
                className="rounded-full p-0.5 hover:bg-white/15"
              >
                <ChevronRight size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setHideBanner(true)}
              aria-label="Close banner"
              className="ml-auto rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {activeSidebar && !hideSidebar && (
        <div className="fixed bottom-5 left-5 z-50 w-64 rounded-2xl border border-[#C5D3DC] bg-[#263F52] p-4 text-white shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#5f839b] px-2.5 py-0.5 text-[10px] font-semibold">
              <Sparkles size={11} />
              Sidebar Promo
            </span>
            <button
              type="button"
              onClick={() => setHideSidebar(true)}
              className="text-white/70 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          <h4 className="mt-2.5 text-xs font-bold leading-relaxed">
            {activeSidebar.title}
          </h4>

          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleAdClick(activeSidebar)}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-[11px] font-bold text-[#263F52] hover:bg-[#E3C39D]"
            >
              Explore <ArrowRight size={13} />
            </button>

            {sidebarAds.length > 1 && (
              <span className="text-[10px] text-white/70">
                {sidebarIndex + 1} / {sidebarAds.length}
                <button
                  type="button"
                  onClick={() =>
                    setSidebarIndex((prev) => (prev + 1) % sidebarAds.length)
                  }
                  className="ml-1.5 underline"
                >
                  Next
                </button>
              </span>
            )}
          </div>
        </div>
      )}

      {activePopup && !hidePopup && (
        <div className="fixed bottom-5 right-5 z-50 w-72 rounded-2xl border border-[#C5D3DC] bg-white p-4 text-[#071739] shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE8EC] text-[#345A70]">
                <Megaphone size={16} />
              </span>
              <div>
                <p className="text-[10px] font-semibold text-[#A68868]">
                  Featured Offer
                </p>
                <h4 className="text-xs font-bold text-[#071739]">
                  {activePopup.title}
                </h4>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHidePopup(true)}
              className="text-[#71808B] hover:text-[#071739]"
            >
              <X size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleAdClick(activePopup)}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#486382] py-2 text-xs font-semibold text-white hover:bg-[#345A70]"
          >
            Learn More <ArrowRight size={14} />
          </button>

          {popupAds.length > 1 && (
            <div className="mt-2 flex justify-between text-[10px] text-[#71808B]">
              <span>
                Ad {popupIndex + 1} of {popupAds.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPopupIndex((prev) => (prev + 1) % popupAds.length)
                }
                className="font-semibold text-[#345A70] underline"
              >
                Next Ad
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
