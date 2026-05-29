"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button } from "./Button";

const STORAGE_KEY = "cfr-cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(window.localStorage.getItem(STORAGE_KEY) !== "accepted");
  }, []);

  if (!visible) return null;

  const accept = () => {
    window.localStorage.setItem(STORAGE_KEY, "accepted");
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-[1.5rem] border border-neutral-200 bg-white p-4 shadow-2xl dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-neutral-950 dark:text-white">
            Cookie notice
          </p>
          <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            We use essential cookies for login and language routing. Analytics
            and advertising cookies are not enabled in this MVP. Read the cookie
            policy for details.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            href="/legal/cookies"
            className="inline-flex h-9 items-center rounded-md border border-neutral-200 px-4 text-sm font-medium dark:border-neutral-800"
          >
            Learn more
          </Link>
          <Button type="button" onClick={accept}>
            Accept
          </Button>
        </div>
      </div>
    </div>
  );
}
