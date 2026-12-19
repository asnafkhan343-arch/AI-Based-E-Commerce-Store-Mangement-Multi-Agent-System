import React, { useState } from "react";
import { Package, Headphones, Footprints, Briefcase, Cable } from "lucide-react";
import { resolveImageUrl } from "../api/client";

export default function ProductThumb({ name = "", category = "", imageUrl = "", size = "md" }) {
  const [imgError, setImgError] = useState(false);

  const dims = size === "lg" ? "h-28 w-28 rounded-2xl" : size === "sm" ? "h-9 w-9 rounded-lg" : "h-10 w-10 rounded-xl";
  const iconSize = size === "lg" ? "h-11 w-11" : "h-5 w-5";

  const src = resolveImageUrl(imageUrl);
  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={`${dims} object-cover border border-slate-200 bg-white shrink-0`}
      />
    );
  }

  const lower = `${category} ${name}`.toLowerCase();
  let Icon = Package;
  let tint = "bg-primary-light text-primary";
  if (lower.includes("headphone") || lower.includes("electronic") || lower.includes("watch")) {
    Icon = Headphones;
    tint = "bg-blue-50 text-blue-700";
  } else if (lower.includes("shoe") || lower.includes("footwear")) {
    Icon = Footprints;
    tint = "bg-amber-50 text-amber-700";
  } else if (lower.includes("bag") || lower.includes("backpack")) {
    Icon = Briefcase;
    tint = "bg-indigo-50 text-indigo-700";
  } else if (lower.includes("cable") || lower.includes("accessor") || lower.includes("stand")) {
    Icon = Cable;
    tint = "bg-sky-50 text-sky-700";
  }

  return (
    <div className={`${dims} ${tint} flex items-center justify-center shrink-0 border border-slate-100`}>
      <Icon className={iconSize} />
    </div>
  );
}
