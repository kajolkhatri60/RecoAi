import { useEffect, useState } from "react";

const SECTION_IDS = ["top", "about", "features", "how-it-works", "vibe-matching", "dashboard", "cta"];

export function useScrollNav() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      setScrolled(y > 8);

      const viewportCenter = y + window.innerHeight * 0.25;
      let current = "top";
      let closestDistance = Infinity;

      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const rectTop = el.offsetTop;
        const distance = Math.abs(rectTop - viewportCenter);
        if (distance < closestDistance) {
          closestDistance = distance;
          current = id;
        }
      });

      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return { scrolled, activeSection };
}

