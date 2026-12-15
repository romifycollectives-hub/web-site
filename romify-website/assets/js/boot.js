/* Hides hero text for a moment so the entrance animation starts clean (max 4 s). */
{const r=document.documentElement;if(matchMedia("(prefers-reduced-motion: no-preference)").matches){r.classList.add("gs-wait");setTimeout(()=>r.classList.remove("gs-wait"),4000)}}
