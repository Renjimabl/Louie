(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Sticky frosted header on scroll
  const topbar = document.getElementById("homeTopbar");
  const syncTopbar = () => {
    if (!topbar) return;
    topbar.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  syncTopbar();
  window.addEventListener("scroll", syncTopbar, { passive: true });

  // 2. Interactive LED Mirror Controls (CCT, Power, Anti-Fog)
  const heroStage = document.getElementById("heroStage");
  const mirrorFrame = document.getElementById("ledMirrorFrame");
  const modeLabel = document.getElementById("mirrorModeLabel");
  const powerBtn = document.getElementById("mirrorPowerBtn");
  const defogBtn = document.getElementById("mirrorDefogBtn");
  const camBtn = document.getElementById("mirrorCamBtn");
  const camVideo = document.getElementById("mirrorCameraVideo");
  const uploadBtn = document.getElementById("mirrorUploadBtn");
  const photoInput = document.getElementById("mirrorPhotoInput");
  const photoPreview = document.getElementById("mirrorPhotoPreview");
  const liveCamBadge = document.getElementById("liveCamBadge");
  const privacyNote = document.getElementById("mirrorPrivacyNote");
  const cctChips = document.querySelectorAll(".cct-chip");

  let activeCctLabel = "3000K Warm Brass Glow";
  let defogTimer = null;
  let activeStream = null;
  let activePhotoUrl = null;

  const stopCamera = () => {
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
    }
    if (camVideo) {
      camVideo.srcObject = null;
    }
    if (mirrorFrame) {
      mirrorFrame.dataset.cam = "off";
    }
    if (camBtn) {
      camBtn.classList.remove("is-active");
      camBtn.setAttribute("aria-pressed", "false");
      const labelSpan = camBtn.querySelector("span:last-child");
      if (labelSpan) labelSpan.textContent = "View Yourself";
    }
    if (liveCamBadge && mirrorFrame?.dataset.photo !== "on") {
      liveCamBadge.textContent = "Studio Reflection";
    }
  };

  const clearPhoto = () => {
    if (activePhotoUrl) {
      URL.revokeObjectURL(activePhotoUrl);
      activePhotoUrl = null;
    }
    if (photoPreview) {
      photoPreview.removeAttribute("src");
    }
    if (mirrorFrame) {
      mirrorFrame.dataset.photo = "off";
    }
    if (uploadBtn) {
      uploadBtn.classList.remove("is-active");
      const span = uploadBtn.querySelector("span");
      if (span) span.textContent = "Photo";
    }
  };

  const setPower = (isOn) => {
    if (!mirrorFrame || !powerBtn || !modeLabel) return;
    mirrorFrame.dataset.power = isOn ? "on" : "off";
    powerBtn.classList.toggle("is-active", isOn);
    powerBtn.setAttribute("aria-pressed", String(isOn));
    modeLabel.textContent = isOn ? activeCctLabel : "Standby · Touch LED to Illuminate";
  };

  cctChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cct = chip.dataset.cct || "warm";
      activeCctLabel = chip.dataset.label || activeCctLabel;

      cctChips.forEach((btn) => btn.classList.remove("is-active"));
      chip.classList.add("is-active");

      if (heroStage) {
        heroStage.dataset.cct = cct;
      }
      setPower(true);
    });
  });

  if (powerBtn && mirrorFrame) {
    powerBtn.addEventListener("click", () => {
      const isCurrentlyOn = mirrorFrame.dataset.power !== "off";
      setPower(!isCurrentlyOn);
    });
  }

  if (defogBtn && mirrorFrame && modeLabel) {
    defogBtn.addEventListener("click", () => {
      if (defogTimer) {
        window.clearTimeout(defogTimer);
        defogTimer = null;
      }

      const willEnable = !defogBtn.classList.contains("is-active");
      defogBtn.classList.toggle("is-active", willEnable);
      defogBtn.setAttribute("aria-pressed", String(willEnable));

      if (willEnable) {
        // Briefly demonstrate mist clearing when Anti-Fog heater engages
        mirrorFrame.dataset.defog = "mist";
        modeLabel.textContent = "Heating Glass · Clearing Mist...";
        defogTimer = window.setTimeout(() => {
          mirrorFrame.dataset.defog = "clear";
          modeLabel.textContent = "Anti-Fog Active · Crystal Clear";
        }, 420);
      } else {
        mirrorFrame.dataset.defog = "mist";
        modeLabel.textContent = "Anti-Fog Off · Ambient Steam";
      }
    });
  }

  if (camBtn && camVideo && mirrorFrame) {
    const requestStream = async () => {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (constraintErr) {
        if (
          constraintErr &&
          (constraintErr.name === "OverconstrainedError" || constraintErr.name === "NotFoundError")
        ) {
          return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        throw constraintErr;
      }
    };

    const describeCameraError = (err) => {
      const name = err?.name || "";
      if (!window.isSecureContext) {
        return "Live camera is blocked on non-HTTPS addresses. Open http://localhost:8000 or use Photo preview.";
      }
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        return "Camera permission was blocked in your browser. Allow camera access or click Photo to preview a selfie.";
      }
      if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        return "No webcam detected on this device. Click Photo to upload or capture a picture in the mirror.";
      }
      if (name === "NotReadableError" || name === "TrackStartError") {
        return "Your camera is currently in use by another app. Close the other app or click Photo.";
      }
      return `Unable to start camera (${name || "unavailable"}). Click Photo to preview a picture instead.`;
    };

    camBtn.addEventListener("click", async () => {
      if (activeStream) {
        stopCamera();
        if (privacyNote) {
          privacyNote.innerHTML =
            "Camera stopped. Click <strong>View Yourself</strong> or <strong>Photo</strong> anytime.";
        }
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (privacyNote) {
          privacyNote.textContent = describeCameraError(null);
        }
        return;
      }

      clearPhoto();
      const labelSpan = camBtn.querySelector("span:last-child");
      if (labelSpan) labelSpan.textContent = "Starting...";

      try {
        activeStream = await requestStream();
        camVideo.srcObject = activeStream;
        mirrorFrame.style.transform = "";
        mirrorFrame.dataset.cam = "on";

        camVideo.play().catch(() => {});

        camBtn.classList.add("is-active");
        camBtn.setAttribute("aria-pressed", "true");
        if (labelSpan) labelSpan.textContent = "Camera On";
        if (liveCamBadge) liveCamBadge.textContent = "Live Mirror · Private";
        if (privacyNote) {
          privacyNote.textContent =
            "Live reflection active locally in your browser (not recorded). Switch 3000K / 4500K / 6000K below.";
        }
        setPower(true);
      } catch (err) {
        stopCamera();
        if (privacyNote) {
          privacyNote.textContent = describeCameraError(err);
        }
      }
    });

    window.addEventListener("pagehide", stopCamera);
  }

  if (uploadBtn && photoInput && photoPreview && mirrorFrame) {
    uploadBtn.addEventListener("click", () => {
      if (mirrorFrame.dataset.photo === "on") {
        clearPhoto();
        if (liveCamBadge) liveCamBadge.textContent = "Studio Reflection";
        if (privacyNote) {
          privacyNote.innerHTML =
            "Photo cleared. Click <strong>View Yourself</strong> or <strong>Photo</strong> anytime.";
        }
        return;
      }
      photoInput.click();
    });

    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;

      stopCamera();
      clearPhoto();
      activePhotoUrl = URL.createObjectURL(file);
      photoPreview.src = activePhotoUrl;
      mirrorFrame.style.transform = "";
      mirrorFrame.dataset.photo = "on";
      uploadBtn.classList.add("is-active");
      const span = uploadBtn.querySelector("span");
      if (span) span.textContent = "Clear Photo";
      if (liveCamBadge) liveCamBadge.textContent = "Photo Reflection · Private";
      if (privacyNote) {
        privacyNote.textContent =
          "Previewing your photo inside the mirror (stays local in your browser). Try 3000K / 4500K / 6000K below.";
      }
      photoInput.value = "";
      setPower(true);
    });
  }

  // 3. Keep mirror controls steady without 3D Z-plane clipping
  // (3D CSS rotation pushed inner touch buttons behind z=0 in Chromium)

  // 4. Floating Ambient Light Motes
  const particleContainer = document.getElementById("ambientParticles");
  if (!prefersReducedMotion && particleContainer) {
    const moteCount = 18;
    for (let i = 0; i < moteCount; i += 1) {
      const mote = document.createElement("span");
      mote.className = "light-mote";
      const size = 3 + (i % 5) * 1.6;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(i * 17 + 7) % 96}%`;
      mote.style.top = `${25 + ((i * 23) % 70)}%`;
      mote.style.setProperty("--mote-dur", `${8 + (i % 6) * 2.2}s`);
      mote.style.setProperty("--mote-delay", `${-(i * 1.3)}s`);
      particleContainer.appendChild(mote);
    }
  }

  // 5. Scroll Reveal & Stat Counter Animations
  const revealItems = document.querySelectorAll(".reveal-on-scroll");
  const statCounters = document.querySelectorAll(".stat-num[data-count]");

  const animateCounter = (el) => {
    if (el.dataset.animated === "true") return;
    el.dataset.animated = "true";

    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion || !target) {
      el.textContent = `${target.toLocaleString()}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = `${current.toLocaleString()}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      }
    };
    window.requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const statObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    statCounters.forEach((counter) => statObserver.observe(counter));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    statCounters.forEach(animateCounter);
  }
})();
