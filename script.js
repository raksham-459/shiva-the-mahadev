/* ==========================================================================
   Shiva The Mahadev — Interactive Logic
   ========================================================================== */

(function () {
    "use strict";

    const WHATSAPP_NUMBER = "918580465122";

    const SERVICE_OPTIONS = {
        "Electrical Service": [
            "Appliance Repair (Fans, Heaters)",
            "Home Visit / Wiring",
            "New Electrical Items Enquiry"
        ],
        "Car Wash": [
            "Basic Wash (₹199)",
            "Foam Wash (₹349)",
            "Interior Clean (₹499)",
            "Polish & Shine (₹799)"
        ],
        "Car Accessories": [
            "Seat Covers & Interior",
            "LED Lights & Fog Lamps",
            "Android Stereo & Speakers",
            "Body Kits, Wraps & Styling"
        ]
    };

    /* 1. Theme Toggle (persisted across all pages)
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", document.body.classList.contains("dark") ? "true" : "false");
        themeToggle.addEventListener("click", function () {
            const isDark = document.body.classList.toggle("dark");
            localStorage.setItem("stm_theme", isDark ? "dark" : "light");
            themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
        });
    }

    /* 2. Sticky Header Shadow & Mobile Drawer
       ---------------------------------------------------------------------- */
    const siteHeader = document.getElementById("site-header");
    if (siteHeader) {
        const updateHeaderScroll = function () {
            siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
        };
        updateHeaderScroll();
        window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    }

    const menuToggle = document.getElementById("menu-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    if (menuToggle && mobileDrawer) {
        const closeDrawer = function () {
            mobileDrawer.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        };

        menuToggle.addEventListener("click", function () {
            const isOpen = mobileDrawer.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        mobileDrawer.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeDrawer);
        });

        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
                closeDrawer();
            }
        });
    }

    /* 3. Dynamic Booking Form & Package Pre-selection
       ---------------------------------------------------------------------- */
    const bookingForm = document.getElementById("booking-form");
    const serviceSelect = document.getElementById("booking-service");
    const optionSelect = document.getElementById("booking-option");
    const feedbackEl = document.getElementById("booking-feedback");

    function populateServiceOptions(serviceName, preferredOption) {
        if (!optionSelect) return;
        const options = SERVICE_OPTIONS[serviceName] || ["General Enquiry"];
        optionSelect.innerHTML = "";

        options.forEach(function (item) {
            const opt = document.createElement("option");
            opt.value = item;
            opt.textContent = item;
            if (preferredOption && item === preferredOption) {
                opt.selected = true;
            }
            optionSelect.appendChild(opt);
        });
    }

    if (serviceSelect && optionSelect) {
        const params = new URLSearchParams(window.location.search);
        const paramService = params.get("service");
        const paramOption = params.get("option");

        if (paramService && SERVICE_OPTIONS[paramService]) {
            serviceSelect.value = paramService;
        }
        populateServiceOptions(serviceSelect.value, paramOption);

        serviceSelect.addEventListener("change", function () {
            populateServiceOptions(serviceSelect.value, null);
        });
    }

    document.querySelectorAll(".select-package-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const targetService = btn.getAttribute("data-service");
            const targetPackage = btn.getAttribute("data-package");

            if (serviceSelect && targetService) {
                serviceSelect.value = targetService;
                populateServiceOptions(targetService, targetPackage);
            }

            const bookingSection = document.getElementById("booking");
            if (bookingSection) {
                bookingSection.scrollIntoView({ behavior: "smooth" });
            }

            const nameInput = document.getElementById("booking-name");
            if (nameInput) {
                setTimeout(function () {
                    nameInput.focus({ preventScroll: true });
                }, 420);
            }
        });
    });

    function showFeedback(type, htmlContent) {
        if (!feedbackEl) return;
        feedbackEl.className = "form-feedback " + (type === "error" ? "is-error" : "is-success");
        feedbackEl.innerHTML = htmlContent;
    }

    if (bookingForm) {
        bookingForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const nameInput = document.getElementById("booking-name");
            const phoneInput = document.getElementById("booking-phone");
            const slotInput = document.getElementById("booking-slot");
            const msgInput = document.getElementById("booking-message");

            const name = nameInput ? nameInput.value.trim() : "";
            const rawPhone = phoneInput ? phoneInput.value.trim() : "";
            const digitsOnly = rawPhone.replace(/\D/g, "");
            const service = serviceSelect ? serviceSelect.value : "General Service";
            const option = optionSelect ? optionSelect.value : "";
            const slot = slotInput ? slotInput.value : "";
            const details = msgInput ? msgInput.value.trim() : "";

            if (name.length < 2) {
                showFeedback("error", "Please enter your name so our team knows who to contact.");
                if (nameInput) nameInput.focus();
                return;
            }

            if (digitsOnly.length < 10) {
                showFeedback("error", "Please enter a valid 10-digit phone number.");
                if (phoneInput) phoneInput.focus();
                return;
            }

            const lines = [
                "Hello Shiva The Mahadev, I would like to book a service:",
                "",
                "Name: " + name,
                "Phone: " + rawPhone,
                "Service: " + service
            ];
            if (option) lines.push("Package / Type: " + option);
            if (slot) lines.push("Preferred Time: " + slot);
            if (details) lines.push("Details: " + details);

            const waUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));

            showFeedback(
                "success",
                'Booking details ready! Opening WhatsApp... If it did not open automatically, <a href="' +
                    waUrl +
                    '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">click here to send on WhatsApp</a>.'
            );

            window.open(waUrl, "_blank", "noopener,noreferrer");
        });
    }

    /* 4. Category Filters (Accessories & Gallery)
       ---------------------------------------------------------------------- */
    document.querySelectorAll(".filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const filter = btn.getAttribute("data-filter");
            const targetId = btn.getAttribute("data-target");
            const container = targetId ? document.getElementById(targetId) : null;
            if (!container) return;

            const group = btn.closest(".filter-tabs");
            if (group) {
                group.querySelectorAll(".filter-btn").forEach(function (b) {
                    b.classList.remove("is-active");
                });
            }
            btn.classList.add("is-active");

            container.querySelectorAll("[data-category]").forEach(function (item) {
                const cat = item.getAttribute("data-category");
                const visible = filter === "all" || cat === filter;
                item.classList.toggle("is-hidden", !visible);
            });
        });
    });

    /* 5. Gallery Lightbox Viewer
       ---------------------------------------------------------------------- */
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxDesc = document.getElementById("lightbox-desc");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");
    const galleryGrid = document.getElementById("gallery-grid");

    if (lightbox && galleryGrid) {
        let currentIndex = 0;

        function getVisibleItems() {
            return Array.from(galleryGrid.querySelectorAll(".gallery-item:not(.is-hidden)"));
        }

        function renderLightbox(index) {
            const items = getVisibleItems();
            if (!items.length) return;
            currentIndex = (index + items.length) % items.length;
            const item = items[currentIndex];
            const src = item.getAttribute("data-src") || "";
            const title = item.getAttribute("data-title") || "";
            const desc = item.getAttribute("data-desc") || "";

            lightboxImg.src = src;
            lightboxImg.alt = title;
            lightboxTitle.textContent = title;
            lightboxDesc.textContent = desc;
        }

        function openLightbox(item) {
            const items = getVisibleItems();
            const idx = items.indexOf(item);
            renderLightbox(idx >= 0 ? idx : 0);
            lightbox.removeAttribute("hidden");
            lightbox.classList.add("is-open");
            document.body.style.overflow = "hidden";
            if (lightboxClose) lightboxClose.focus();
        }

        function closeLightbox() {
            lightbox.classList.remove("is-open");
            lightbox.setAttribute("hidden", "");
            document.body.style.overflow = "";
        }

        galleryGrid.querySelectorAll(".gallery-item").forEach(function (item) {
            item.addEventListener("click", function () {
                openLightbox(item);
            });
        });

        if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
        if (lightboxPrev) {
            lightboxPrev.addEventListener("click", function () {
                renderLightbox(currentIndex - 1);
            });
        }
        if (lightboxNext) {
            lightboxNext.addEventListener("click", function () {
                renderLightbox(currentIndex + 1);
            });
        }

        lightbox.addEventListener("click", function (e) {
            if (e.target === lightbox) closeLightbox();
        });

        document.addEventListener("keydown", function (e) {
            if (!lightbox.classList.contains("is-open")) return;
            if (e.key === "Escape") closeLightbox();
            if (e.key === "ArrowLeft") renderLightbox(currentIndex - 1);
            if (e.key === "ArrowRight") renderLightbox(currentIndex + 1);
        });
    }
})();