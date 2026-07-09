"use client";

import { useEffect } from "react";
import { CART_ITEMS_UPDATED_EVENT } from "@/services/cartService";

const CHECKOUT_SELECTION_KEY = "checkout:selected-product-ids";

export function SuccessCartSync() {
	useEffect(() => {
		if (typeof window === "undefined") {
			return;
		}

		sessionStorage.removeItem(CHECKOUT_SELECTION_KEY);
		window.dispatchEvent(new Event(CART_ITEMS_UPDATED_EVENT));
	}, []);

	return null;
}