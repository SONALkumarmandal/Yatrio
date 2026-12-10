// Demo In-Memory & LocalStorage Database for testing the Admin Console manually
import { destinations as seedDestinations } from "../data/destinations";

const STORAGE_KEY = "yatrio_demo_db_destinations";
const ANALYTICS_KEY = "yatrio_demo_db_analytics";
const PROJECTS_KEY = "yatrio_demo_db_projects";
const FAVORITES_KEY = "yatrio_demo_db_favorites";
const USERS_KEY = "yatrio_demo_db_users";

function getInitialUsers() {
  return [
    {
      id: "demo-admin-id",
      email: "admin@yatrio.com",
      username: "admin",
      full_name: "Demo Admin",
      role: "admin",
      status: "active",
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
      last_login_at: new Date().toISOString(),
    },
    {
      id: "demo-user-id",
      email: "traveler@yatrio.com",
      username: "traveler",
      full_name: "Rahul Sharma",
      role: "user",
      status: "active",
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
      last_login_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: "demo-user-2",
      email: "ananya.verma@example.com",
      username: "ananyav",
      full_name: "Ananya Verma",
      role: "user",
      status: "active",
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
      last_login_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];
}

export function loadDemoUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const initial = getInitialUsers();
  saveDemoUsers(initial);
  return initial;
}

export function saveDemoUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {}
}

function getInitialProjects() {
  return [
    {
      id: "proj-1",
      name: "Winter Kerala Slow Escape",
      description: "Alleppey backwaters & tea plantation walks",
      status: "draft",
      data: { travelers: 2, vibe: "Slow Morings", budget: 35000, days: 6 },
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: "proj-2",
      name: "Ladakh High Passes Roadtrip",
      description: "Pangong Tso & Nubra Valley stargazing",
      status: "confirmed",
      data: { travelers: 4, vibe: "Mountain Passes", budget: 68000, days: 8 },
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];
}

export function loadDemoProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  const initial = getInitialProjects();
  saveDemoProjects(initial);
  return initial;
}

export function saveDemoProjects(projects) {
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {}
}

function getInitialFavorites() {
  return ["kerala", "ladakh"];
}

export function loadDemoFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  const initial = getInitialFavorites();
  saveDemoFavorites(initial);
  return initial;
}

export function saveDemoFavorites(favs) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
  } catch {}
}

// Initialize initial dataset from seed destinations
function getInitialDestinations() {
  return seedDestinations.map((d, index) => ({
    id: `dest-${index + 1}`,
    name: d.name,
    title: `${d.name}: ${d.label || d.state}`,
    slug: d.slug,
    state: d.state || "",
    city: d.name,
    country: d.region === "Beyond" ? "International" : "India",
    region: d.region === "Beyond" ? "International" : d.region,
    label: d.label || "Curated",
    price: parseInt(String(d.price).replace(/[^0-9]/g, ""), 10) || 19500,
    duration_days: parseInt(String(d.duration).replace(/[^0-9]/g, ""), 10) || 6,
    duration: d.duration || "6 days",
    season: d.season || "Year Round",
    description: d.description || "",
    highlights: Array.isArray(d.highlights) ? d.highlights : ["Curated stays", "Private driver", "Scenic trails"],
    image: d.image,
    image_url: d.image,
    media: [{ id: `m-${index + 1}`, url: d.image, type: "image", is_primary: true }],
    gallery: d.gallery || [],
    timeline: d.timeline || [],
    is_published: index !== 10, // make Andaman a draft for testing published/draft toggling!
    featured: index < 3,
    created_at: new Date(Date.now() - (index * 86400000)).toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

// Load destinations from LocalStorage or initialize
export function loadDemoDestinations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Failed to load demo DB from localStorage, re-initializing:", err);
  }

  const initial = getInitialDestinations();
  saveDemoDestinations(initial);
  return initial;
}

// Save destinations to LocalStorage
export function saveDemoDestinations(destinations) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(destinations));
  } catch (err) {
    console.error("Failed to save demo DB to localStorage:", err);
  }
}

// Reset Demo DB to factory defaults
export function resetDemoDb() {
  const initial = getInitialDestinations();
  saveDemoDestinations(initial);
  localStorage.removeItem(ANALYTICS_KEY);
  return initial;
}

// Demo Database Query & Mutation Methods
export const demoDb = {
  // 1. Get Destinations with Search, Pagination, & Filter
  getDestinations({ page = 1, pageSize = 50, search = "", isPublished = null } = {}) {
    let list = loadDemoDestinations();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.name?.toLowerCase().includes(q) ||
          d.title?.toLowerCase().includes(q) ||
          d.state?.toLowerCase().includes(q) ||
          d.country?.toLowerCase().includes(q) ||
          d.region?.toLowerCase().includes(q) ||
          d.slug?.toLowerCase().includes(q)
      );
    }

    if (isPublished !== null && isPublished !== undefined && isPublished !== "") {
      const pubBool = isPublished === true || isPublished === "true";
      list = list.filter((d) => Boolean(d.is_published) === pubBool);
    }

    const total = list.length;
    const startIndex = (page - 1) * pageSize;
    const items = list.slice(startIndex, startIndex + pageSize);

    return {
      items,
      total,
      page: Number(page),
      page_size: Number(pageSize),
      total_pages: Math.ceil(total / pageSize) || 1,
    };
  },

  // 2. Get Single Destination by ID
  getDestinationById(id) {
    const list = loadDemoDestinations();
    return list.find((d) => String(d.id) === String(id)) || null;
  },

  // 3. Get Single Destination by Slug
  getDestinationBySlug(slug) {
    const list = loadDemoDestinations();
    return list.find((d) => d.slug === slug) || null;
  },

  // 4. Create Destination
  createDestination(data) {
    const list = loadDemoDestinations();
    const newId = `dest-${Date.now()}`;
    const newSlug =
      data.slug ||
      (data.title || data.name || "trip")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const resolvedImage =
      data.image_url ||
      data.image ||
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=85";

    const newDest = {
      id: newId,
      name: data.name || data.title || "New Yatra",
      title: data.title || data.name || "New Yatra",
      slug: newSlug,
      state: data.state || "",
      city: data.city || data.name || "",
      country: data.country || "India",
      region: data.region || "North",
      label: data.label || "Curated",
      price: parseInt(String(data.price || "18500").replace(/[^0-9]/g, ""), 10) || 18500,
      duration_days: parseInt(String(data.duration_days || data.duration || "6").replace(/[^0-9]/g, ""), 10) || 6,
      duration: data.duration || `${data.duration_days || 6} days`,
      season: data.season || "Year Round",
      description: data.description || "",
      highlights: Array.isArray(data.highlights)
        ? data.highlights
        : typeof data.highlights === "string"
        ? data.highlights.split(",").map((s) => s.trim()).filter(Boolean)
        : ["Private transit", "Boutique stays"],
      image: resolvedImage,
      image_url: resolvedImage,
      media: [{ id: `m-${Date.now()}`, url: resolvedImage, type: "image", is_primary: true }],
      gallery: Array.isArray(data.gallery) ? data.gallery : [],
      timeline: Array.isArray(data.timeline) ? data.timeline : [],
      is_published: data.is_published !== undefined ? (data.is_published === true || data.is_published === "true") : true,
      featured: data.featured === true || data.featured === "true",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    list.unshift(newDest);
    saveDemoDestinations(list);
    return newDest;
  },

  // 5. Update Destination
  updateDestination(id, data) {
    const list = loadDemoDestinations();
    const index = list.findIndex((d) => String(d.id) === String(id));

    if (index === -1) {
      throw new Error(`Destination with ID '${id}' not found in demo database.`);
    }

    const existing = list[index];
    const resolvedImage =
      data.image_url ||
      data.image ||
      existing.image ||
      existing.image_url ||
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=85";

    const isPublished =
      data.is_published !== undefined
        ? (data.is_published === true || data.is_published === "true")
        : existing.is_published;

    const isFeatured =
      data.featured !== undefined
        ? (data.featured === true || data.featured === "true")
        : Boolean(existing.featured);

    const updated = {
      ...existing,
      ...data,
      name: data.name || data.title || existing.name,
      title: data.title || data.name || existing.title || existing.name,
      slug: data.slug || existing.slug,
      state: data.state !== undefined ? data.state : existing.state,
      city: data.city !== undefined ? data.city : existing.city,
      country: data.country !== undefined ? data.country : existing.country,
      region: data.region !== undefined ? data.region : existing.region,
      label: data.label !== undefined ? data.label : existing.label,
      image: resolvedImage,
      image_url: resolvedImage,
      media: [{ id: `m-${id}`, url: resolvedImage, type: "image", is_primary: true }],
      gallery: Array.isArray(data.gallery) ? data.gallery : existing.gallery || [],
      timeline: Array.isArray(data.timeline) ? data.timeline : existing.timeline || [],
      highlights: Array.isArray(data.highlights)
        ? data.highlights
        : typeof data.highlights === "string"
        ? data.highlights.split(",").map((s) => s.trim()).filter(Boolean)
        : existing.highlights,
      price: data.price !== undefined ? parseInt(String(data.price).replace(/[^0-9]/g, ""), 10) || existing.price : existing.price,
      duration_days: data.duration_days !== undefined ? parseInt(String(data.duration_days).replace(/[^0-9]/g, ""), 10) || existing.duration_days : existing.duration_days,
      duration: data.duration || `${data.duration_days || existing.duration_days || 6} days`,
      season: data.season !== undefined ? data.season : existing.season,
      description: data.description !== undefined ? data.description : existing.description,
      is_published: isPublished,
      featured: isFeatured,
      updated_at: new Date().toISOString(),
    };

    list[index] = updated;
    saveDemoDestinations(list);
    return updated;
  },

  // 6. Delete Destination
  deleteDestination(id) {
    const list = loadDemoDestinations();
    const filtered = list.filter((d) => String(d.id) !== String(id));

    if (filtered.length === list.length) {
      throw new Error(`Destination with ID '${id}' not found.`);
    }

    saveDemoDestinations(filtered);
    return { success: true, message: `Destination ${id} deleted successfully.`, id };
  },

  // 7. Get Platform Analytics Overview
  getAnalytics() {
    const list = loadDemoDestinations();
    const users = loadDemoUsers();
    const projects = loadDemoProjects();
    const published = list.filter((d) => d.is_published !== false).length;
    const featured = list.filter((d) => Boolean(d.featured)).length;
    const drafts = list.length - published;

    const regionsMap = {};
    list.forEach((d) => {
      const reg = d.region || "Other";
      regionsMap[reg] = (regionsMap[reg] || 0) + 1;
    });

    return {
      health: { database: "demo", checked_at: new Date().toISOString() },
      total_destinations: list.length,
      published_destinations: published,
      draft_destinations: drafts,
      featured_destinations: featured,
      total_inquiries: 148 + list.length * 3,
      active_whatsapp_chats: 32,
      confirmed_bookings_month: 27,
      total_users: users.length,
      active_travelers: users.filter((u) => u.status !== "suspended").length,
      totals: {
        users: users.length,
        admins: users.filter((u) => u.role === "admin").length,
        suspended_users: users.filter((u) => u.status === "suspended").length,
        projects: projects.length,
        destinations: list.length,
        published_destinations: published,
        featured_destinations: featured,
      },
      popular_regions: regionsMap,
      logs: [
        {
          id: 1,
          user_id: "demo-admin-id",
          action: "admin.destination.update",
          detail: "Synced destination catalog & media presets",
          created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
        },
        {
          id: 2,
          user_id: "demo-user-id",
          action: "project.create",
          detail: "Saved Winter Kerala Slow Escape blueprint",
          created_at: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
        },
        {
          id: 3,
          user_id: "demo-user-2",
          action: "auth.login",
          detail: "Traveler session verified",
          created_at: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        },
      ],
      generated_at: new Date().toISOString(),
      is_demo_mode: true,
    };
  },

  // 8. Demo User Authentication
  getDemoAdminUser() {
    return {
      id: "demo-admin-id",
      email: "admin@yatrio.com",
      username: "admin",
      full_name: "Demo Admin",
      role: "admin",
      is_active: true,
      created_at: new Date().toISOString(),
    };
  },

  getDemoTravelerUser() {
    return {
      id: "demo-user-id",
      email: "traveler@yatrio.com",
      username: "traveler",
      full_name: "Rahul Sharma",
      role: "user",
      is_active: true,
      created_at: new Date().toISOString(),
    };
  },

  // 9. Demo Projects (Trips)
  getProjects() {
    const list = loadDemoProjects();
    return {
      items: list,
      total: list.length,
      page: 1,
      page_size: 50,
    };
  },

  createProject(data) {
    const list = loadDemoProjects();
    const newProj = {
      id: `proj-${Date.now()}`,
      name: data.name || "Custom Trip",
      description: data.description || "",
      status: data.status || "draft",
      data: data.data || {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.unshift(newProj);
    saveDemoProjects(list);
    return newProj;
  },

  deleteProject(id) {
    const list = loadDemoProjects();
    const filtered = list.filter((p) => String(p.id) !== String(id));
    saveDemoProjects(filtered);
    return { success: true, id };
  },

  // 10. Demo Favorites (Wishlist)
  getFavorites() {
    const favSlugs = loadDemoFavorites();
    const dests = loadDemoDestinations();
    return favSlugs.map((slug) => dests.find((d) => d.slug === slug)).filter(Boolean);
  },

  addFavorite(slug) {
    const favs = loadDemoFavorites();
    if (!favs.includes(slug)) {
      favs.push(slug);
      saveDemoFavorites(favs);
    }
    return { success: true, slug };
  },

  removeFavorite(slug) {
    let favs = loadDemoFavorites();
    favs = favs.filter((s) => s !== slug);
    saveDemoFavorites(favs);
    return { success: true, slug };
  },

  // 11. Demo Users
  getUsers() {
    const users = loadDemoUsers();
    return {
      items: users,
      total: users.length,
      page: 1,
      page_size: 50,
    };
  },

  updateUser(id, data) {
    const users = loadDemoUsers();
    const idx = users.findIndex((u) => String(u.id) === String(id));
    if (idx === -1) throw new Error("User not found");
    const updated = {
      ...users[idx],
      ...data,
      is_active: data.status ? data.status !== "suspended" : users[idx].is_active,
    };
    users[idx] = updated;
    saveDemoUsers(users);
    return updated;
  },

  // 12. Demo Regions
  getRegions() {
    return ["All regions", "North", "South", "East", "West", "Beyond"];
  },
};
