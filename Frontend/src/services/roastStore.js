// Centralized reactive store for all hover-cycling ("repopping") button texts across Yatrio.
// Managed via Admin Console ("Hover Buttons" section) and persisted in localStorage.

const ROASTS_STORAGE_KEY = "yatrio_button_roasts_v1";
export const ROASTS_UPDATED_EVENT = "yatrio:roasts-updated";

export const DEFAULT_GLOBAL_ROASTS = {
  navbar_whatsapp: {
    label: "Top Navbar · Plan on WhatsApp",
    location: "Global Header CTA",
    lines: [
      "Tailored 1-on-1 👋",
      "Free Itinerary. Zero Spam 🛡️",
      "Goa plan ya sach me chalenge? 🏖️",
      "Direct Concierge ⚡",
      "Overthinking won't book tickets ✈️",
    ],
  },
  packages_card: {
    label: "Packages Page · Scene Banao CTA",
    location: "Packages Grid Cards",
    lines: [
      "Slack: OOO 🏖️",
      "Boss won't know 🤫",
      "Burnout cure 🧘",
      "Instant Quote ⚡",
      "Pack bags! 🧳",
    ],
  },
  trip_planner: {
    label: "Trip Planner · Blueprint CTA",
    location: "/plan Live Boarding Pass",
    lines: [
      "1-on-1 Concierge ⚡",
      "Overthinking won't book flights ✈️",
      "Group chat delayed? Solo flex! 🏔️",
      "Free custom blueprint 👋",
    ],
  },
  dashboard_wishlist: {
    label: "Traveler View · Book Wishlist CTA",
    location: "/dashboard Wishlist Banner",
    lines: [
      "Leaves won't spend themselves 🏖️",
      "Boss won't even notice 🤫",
      "Instant WhatsApp quote ⚡",
    ],
  },
  dashboard_ticket: {
    label: "Traveler View · Lock Boarding Pass",
    location: "/dashboard Saved Plan Cards",
    lines: [
      "No more 'Goa cancel' 💀",
      "Instant Quote ⚡",
      "Pack bags bestie! 🧳",
    ],
  },
  not_found_home: {
    label: "404 Page · Back to Safety",
    location: "NotFoundPage Primary CTA",
    lines: [
      "Are you sure? It's peaceful here 🌲",
      "Real journeys start from getting lost 🧭",
      "One more hover & we book your flight ✈️",
      "Okay fine, heading back home! 🏠",
    ],
  },
  not_found_explore: {
    label: "404 Page · Explore Destinations",
    location: "NotFoundPage Secondary CTA",
    lines: [
      "Mountains over error pages 🏔️",
      "Goa is better than 404 screens 🏖️",
      "Let's find a quiet backwater 🛶",
    ],
  },
  default_cta: {
    label: "Fallback · Generic Action CTA",
    location: "Used when destination has no custom lines",
    lines: [
      "Still thinking? It's free to ask 😉",
      "Mountains are calling, not your boss 🏔️",
      "Annual leaves museum mein rakhoge? 🏖️",
      "Overthinking won't book flights bestie ✈️",
      "Click already! We'll pack your bags too 🎒",
      "Bas ek click door hai sukoon ✨",
    ],
  },
  default_wishlist: {
    label: "Fallback · Save / Wishlist Heart",
    location: "Used when destination has no custom heart lines",
    lines: [
      "Trip kab karoge? 🧐",
      "Wishlist heavy ho gayi 📝",
      "Manifesting won't book flights ✈️",
      "Overthinking level: 999 💀",
      "HR approved leaves in parallel universe 🧳",
      "Bas save hi karoge ya chaloge bhi? 🏔️",
    ],
  },
};

export const DEFAULT_DESTINATION_ROASTS = {
  kerala: {
    cta: [
      "Houseboat chai > Slack 🛶",
      "Munnar mist is calling 🌿",
      "Backwaters over deadlines ☕",
      "Alleppey won't visit itself 🌴",
      "Plan Kerala scene now 🥥",
    ],
    wishlist: [
      "Houseboat kab book karoge? 🛶",
      "Alleppey sun won't wait 🌅",
      "Cardamom hills manifest ho gaye 🌿",
      "Kerala saved 5 times already! 🥥",
    ],
  },
  ladakh: {
    cta: [
      "Pangong Tso bula raha hai 🏔️",
      "Khardung La pe kadak chai ☕",
      "Acclimatize your soul ✨",
      "Passes are open, chalo! 🏍️",
      "Zero network, 100% peace 🌌",
    ],
    wishlist: [
      "Ladakh save karne se nahi hoga 🏍️",
      "Pangong blue needs you 🌊",
      "Overthinking won't cross passes 🏔️",
      "Royal Enfield ready hai? 🧳",
    ],
  },
  goa: {
    cta: [
      "Goa plan cancel nahi hoga 🏖️",
      "South Goa sunsets > spreadsheets 🍹",
      "Fontainhas cafes are waiting ☕",
      "Linen shirts pack karo! 🩳",
      "Beaches over burnout 🌊",
    ],
    wishlist: [
      "Goa plan execute kab hoga? 💀",
      "Manifesting won't book shacks 🏖️",
      "Sunsets over cubicle lights 🌅",
      "Save kiya? Ab tickets bhi kara lo ✈️",
    ],
  },
  bali: {
    cta: [
      "Ubud pool villa ready 🌴",
      "Floating breakfast awaits 🥥",
      "Visa on arrival ready ✈️",
      "Uluwatu sunset sundowner 🌅",
      "Trade zoom calls for Bali vibes ✨",
    ],
    wishlist: [
      "Passport stamp kab lagega? 🛂",
      "Bali saved, pack bags bestie 🧳",
      "Matcha latte in Ubud awaits 🌿",
      "Bali wishlist hoarder alert! 🌴",
    ],
  },
  kashmir: {
    cta: [
      "Shikara ride at golden hour 🛶",
      "Kahwa on houseboat balcony ☕",
      "Gulmarg snowline calling ❄️",
      "Paradise on Earth awaits 🏔️",
      "Dal Lake over screen time ⛵",
    ],
    wishlist: [
      "Dal Lake sirf screen pe dekhoge? 🛶",
      "Gulmarg snow is calling ❄️",
      "Kashmir saved again! Chalte hain ✨",
      "Houseboat balcony awaits you ☕",
    ],
  },
  srinagar: {
    cta: [
      "Shikara ride at golden hour 🛶",
      "Kahwa on houseboat balcony ☕",
      "Gulmarg snowline calling ❄️",
      "Paradise on Earth awaits 🏔️",
      "Dal Lake over screen time ⛵",
    ],
    wishlist: [
      "Dal Lake sirf screen pe dekhoge? 🛶",
      "Gulmarg snow is calling ❄️",
      "Kashmir saved again! Chalte hain ✨",
      "Houseboat balcony awaits you ☕",
    ],
  },
  rajasthan: {
    cta: [
      "Fort sunsets & royalty 🏰",
      "Havelis over cubicles 👑",
      "Udaipur lake boat sunset ⛵",
      "Live like a Maharaja 🏜️",
      "Desert stargazing awaits ⛺",
    ],
    wishlist: [
      "Maharaja treatment kab loge? 👑",
      "Desert sunset saved again 🏜️",
      "Palaces await your arrival 🏰",
      "Royalty manifest kar rahe ho? ✨",
    ],
  },
  himachal: {
    cta: [
      "Cedar air & hot maggi 🌲",
      "Old Manali cozy cafes ☕",
      "Work from mountains mode 🏔️",
      "Pahad sach me bula rahe hain! ❄️",
      "Wood cabins over office chairs 🪵",
    ],
    wishlist: [
      "Pahad kab aa rahe ho? 🏔️",
      "Wood cabins miss you 🌲",
      "Himachal saved 100 times ☕",
      "Maggi thandi ho jayegi chalo! 🍜",
    ],
  },
  andaman: {
    cta: [
      "Radhanagar white sands 🏝️",
      "Havelock turquoise waters 🌊",
      "Zero network island bliss 📵",
      "Island flights are ready ✈️",
      "Scuba diving over spreadsheets 🤿",
    ],
    wishlist: [
      "Islands pe kab utroge? 🏝️",
      "Andaman blue ocean awaits 🌊",
      "Coral reefs saved again! 🤿",
      "Island time manifest ho gaya 🌴",
    ],
  },
  meghalaya: {
    cta: [
      "Living root bridges walk 🌿",
      "Dawki crystal clear boat 🛶",
      "Cherrapunji mist & falls 🌧️",
      "India's greenest corner awaits ✨",
      "Cloud trails over desk chairs ☁️",
    ],
    wishlist: [
      "Dawki river pe kab chaloge? 🛶",
      "Clouds miss you bestie ☁️",
      "Root bridges saved again! 🌿",
      "Northeast paradise awaits ✨",
    ],
  },
  thailand: {
    cta: [
      "Phi Phi speedboats ready 🚤",
      "Bangkok midnight pad thai 🍜",
      "Island hopping mode on 🏝️",
      "Kata beach sundowners 🍹",
      "Thailand scene banate hain ✈️",
    ],
    wishlist: [
      "Phi Phi lagoons wait for you 🚤",
      "Thailand bookmark ho gaya 🍜",
      "Pack beach clothes bestie 🏖️",
      "Maya bay manifest kar rahe ho? 🏝️",
    ],
  },
  vietnam: {
    cta: [
      "Train street egg coffee ☕",
      "Ha Long Bay cruise sunset 🛳️",
      "Hoi An lantern boat evening 🏮",
      "Crispy pork banh mi crawl 🥖",
      "Golden Bridge aesthetics ✨",
    ],
    wishlist: [
      "Egg coffee kab piyoge? ☕",
      "Ha Long Bay saved again 🛳️",
      "Hoi An lanterns wait for you 🏮",
      "Vietnam aesthetic saved! 📸",
    ],
  },
  "sri-lanka": {
    cta: [
      "Nine Arch blue train 🚂",
      "Mirissa surf & ocean breeze 🌊",
      "Tea hills unhurried pace ☕",
      "Galle Fort sunset walk 🏰",
      "Ceylon escape is ready 🇱🇰",
    ],
    wishlist: [
      "Blue train pe kab chadhoge? 🚂",
      "Mirissa waves waiting 🌊",
      "Sri Lanka saved again! 🌿",
      "Ceylon tea awaits you ☕",
    ],
  },
};

function cloneDefaults() {
  const globalCopy = {};
  for (const [k, v] of Object.entries(DEFAULT_GLOBAL_ROASTS)) {
    globalCopy[k] = { ...v, lines: [...v.lines] };
  }
  const destCopy = {};
  for (const [k, v] of Object.entries(DEFAULT_DESTINATION_ROASTS)) {
    destCopy[k] = { cta: [...v.cta], wishlist: [...v.wishlist] };
  }
  return { global: globalCopy, destinations: destCopy };
}

export function loadRoastConfig() {
  const defaults = cloneDefaults();
  try {
    const raw = localStorage.getItem(ROASTS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);

    const mergedGlobal = { ...defaults.global };
    if (parsed?.global && typeof parsed.global === "object") {
      for (const [key, val] of Object.entries(parsed.global)) {
        if (mergedGlobal[key] && Array.isArray(val?.lines)) {
          mergedGlobal[key] = { ...mergedGlobal[key], lines: val.lines };
        }
      }
    }

    const mergedDestinations = { ...defaults.destinations };
    if (parsed?.destinations && typeof parsed.destinations === "object") {
      for (const [slug, val] of Object.entries(parsed.destinations)) {
        if (val && typeof val === "object") {
          mergedDestinations[slug] = {
            cta: Array.isArray(val.cta) ? val.cta : [],
            wishlist: Array.isArray(val.wishlist) ? val.wishlist : [],
          };
        }
      }
      // Respect deletions if parsed.destinations is explicitly stored
      return { global: mergedGlobal, destinations: parsed.destinations };
    }

    return { global: mergedGlobal, destinations: mergedDestinations };
  } catch {
    return defaults;
  }
}

export function saveRoastConfig(config) {
  try {
    localStorage.setItem(ROASTS_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new CustomEvent(ROASTS_UPDATED_EVENT));
  } catch (err) {
    console.error("Failed to save button roasts:", err);
  }
}

export function resetRoastConfig() {
  const defaults = cloneDefaults();
  saveRoastConfig(defaults);
  return defaults;
}

export function getGlobalRoastLines(key) {
  const cfg = loadRoastConfig();
  return cfg.global[key]?.lines?.length ? cfg.global[key].lines : DEFAULT_GLOBAL_ROASTS[key]?.lines || [];
}

export function getDestinationRoasts(slug) {
  const cfg = loadRoastConfig();
  const key = String(slug || "").toLowerCase().trim();
  const custom = cfg.destinations[key];
  const fallbackCta = cfg.global.default_cta?.lines || DEFAULT_GLOBAL_ROASTS.default_cta.lines;
  const fallbackWishlist = cfg.global.default_wishlist?.lines || DEFAULT_GLOBAL_ROASTS.default_wishlist.lines;

  return {
    cta: custom?.cta?.length ? custom.cta : fallbackCta,
    wishlist: custom?.wishlist?.length ? custom.wishlist : fallbackWishlist,
  };
}
