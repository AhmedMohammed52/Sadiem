import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { getSettings } from "../../services/settingsService";

export default function FloatingWhatsApp() {
  const [phone, setPhone] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        const settings = await getSettings();

        if (isMounted) {
          setPhone(settings.social.whatsapp || "");
          setIsVisible(true);
        }
      } catch (error) {
        console.error("WhatsApp settings error:", error);
      }
    }

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  const whatsappNumber = phone.replace(/\D/g, "").replace(/^00/, "");
  const message = encodeURIComponent("مرحباً سديم، عندي استفسار");

  if (!whatsappNumber) return null;

  return (
    <a
      href={`https://wa.me/${whatsappNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصلي معنا عبر واتساب"
      title="تواصلي معنا عبر واتساب"
      className={`
        group fixed bottom-5 left-5 z-30
        flex items-center gap-3
        transition-all duration-500 ease-out
        ${
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-5 scale-75 opacity-0"
        }
      `}
    >
      {/* Desktop Tooltip */}
      <span
        className="
          hidden md:block
          rounded-full bg-white px-4 py-2
          text-sm font-medium text-gray-700
          shadow-lg shadow-black/10
          opacity-0 translate-x-2
          transition-all duration-300
          group-hover:opacity-100
          group-hover:translate-x-0
          pointer-events-none
        "
      >
        عندك استفسار؟ كلمينا 💬
      </span>

      {/* WhatsApp Button */}
      <span
        className="
          relative grid size-14 shrink-0 place-items-center
          rounded-full bg-[#25D366] text-white
          shadow-[0_4px_16px_rgba(37,211,102,0.28)]
          transition-all duration-300
          group-hover:scale-110
          group-hover:shadow-[0_6px_22px_rgba(37,211,102,0.38)]
          active:scale-95
        "
      >
        {/* Subtle Pulse */}
        <span
          className="
            absolute inset-0 rounded-full
            bg-[#25D366]
            animate-[whatsapp-pulse_3s_ease-out_infinite]
            pointer-events-none
          "
        />

        <MessageCircle
          className="relative z-10 size-7"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </span>
    </a>
  );
}
