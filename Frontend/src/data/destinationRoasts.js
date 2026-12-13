import { getDestinationRoasts } from "../services/roastStore";

export function getDestinationCtaRoasts(slug) {
  return getDestinationRoasts(slug).cta;
}

export function getDestinationWishlistRoasts(slug) {
  return getDestinationRoasts(slug).wishlist;
}
