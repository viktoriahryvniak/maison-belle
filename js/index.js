const pageState = {
  lastFocusedElement: null,
  galleryIndex: 0,
  unlockTimer: null,
};

/* ================= GENERAL HELPERS ================= */

const getScrollbarWidth = () => {
  return window.innerWidth - document.documentElement.clientWidth;
};

const getBookingModal = () => {
  return document.querySelector("#booking-modal");
};

const getGalleryLightbox = () => {
  return document.querySelector("#gallery-lightbox");
};

const getHeaderMenuElements = () => {
  return {
    menu: document.querySelector("[data-menu]"),
    menuButton: document.querySelector("[data-menu-button]"),
  };
};

const getGalleryLinks = () => {
  return [...document.querySelectorAll("[data-gallery-open]")];
};

const isBookingModalOpen = () => {
  const modal = getBookingModal();

  return modal?.classList.contains("booking-modal--open") ?? false;
};

const isGalleryLightboxOpen = () => {
  const lightbox = getGalleryLightbox();

  return lightbox?.classList.contains("gallery-lightbox--open") ?? false;
};

const isHeaderMenuOpen = () => {
  const { menu } = getHeaderMenuElements();

  return menu?.classList.contains("header__nav--open") ?? false;
};

const lockPageScroll = () => {
  window.clearTimeout(pageState.unlockTimer);

  if (!document.body.classList.contains("no-scroll")) {
    const scrollbarWidth = getScrollbarWidth();

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  document.body.classList.add("no-scroll");
};

const unlockPageScroll = (delay = 0) => {
  window.clearTimeout(pageState.unlockTimer);

  pageState.unlockTimer = window.setTimeout(() => {
    if (
      isBookingModalOpen() ||
      isGalleryLightboxOpen() ||
      isHeaderMenuOpen()
    ) {
      return;
    }

    document.body.classList.remove("no-scroll");
    document.body.style.paddingRight = "";
  }, delay);
};

/* ================= BOOKING MODAL ================= */

const setBookingMinimumDate = () => {
  const bookingDateInput = document.querySelector("#booking-date");

  if (!bookingDateInput) {
    return;
  }

  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  bookingDateInput.min = `${year}-${month}-${day}`;
};

const clearBookingMessage = () => {
  const bookingModal = getBookingModal();
  const message = bookingModal?.querySelector(".booking-form__message");

  if (!message) {
    return;
  }

  message.textContent = "";
  message.className = "booking-form__message";
};

const openBookingModal = (triggerButton = null) => {
  const bookingModal = getBookingModal();

  if (!bookingModal) {
    return;
  }

  const bookingForm = bookingModal.querySelector("#booking-form");
  const serviceSelect = bookingModal.querySelector("#booking-service");
  const selectedService = triggerButton?.dataset.service;

  pageState.lastFocusedElement = triggerButton || document.activeElement;

  clearBookingMessage();
  bookingForm?.reset();
  setBookingMinimumDate();

  if (selectedService && serviceSelect) {
    serviceSelect.value = selectedService;
  }

  lockPageScroll();

  requestAnimationFrame(() => {
    bookingModal.classList.add("booking-modal--open");
    bookingModal.setAttribute("aria-hidden", "false");
  });

  window.setTimeout(() => {
    bookingModal.querySelector("#booking-name")?.focus();
  }, 350);
};

const closeBookingModal = () => {
  const bookingModal = getBookingModal();

  if (!bookingModal || !isBookingModalOpen()) {
    return;
  }

  bookingModal.classList.remove("booking-modal--open");
  bookingModal.setAttribute("aria-hidden", "true");

  unlockPageScroll(350);

  pageState.lastFocusedElement?.focus();
};

const handleBookingFormSubmit = (event) => {
  const bookingForm = event.target.closest("#booking-form");

  if (!bookingForm) {
    return;
  }

  event.preventDefault();

  const message = bookingForm.querySelector(".booking-form__message");

  if (!bookingForm.checkValidity()) {
    bookingForm.reportValidity();

    if (message) {
      message.textContent = "Будь ласка, заповніть усі обов’язкові поля.";
      message.className =
        "booking-form__message booking-form__message--error";
    }

    return;
  }

  const formData = new FormData(bookingForm);
  const bookingData = Object.fromEntries(formData.entries());

  console.log("Дані запису:", bookingData);

  if (message) {
    message.textContent =
      "Дякуємо! Вашу заявку прийнято. Ми зв’яжемося з вами для підтвердження.";

    message.className =
      "booking-form__message booking-form__message--success";
  }

  bookingForm.reset();
  setBookingMinimumDate();
};

/* ================= HEADER MENU ================= */

const openHeaderMenu = () => {
  const { menu, menuButton } = getHeaderMenuElements();

  if (!menu || !menuButton) {
    return;
  }

  menu.classList.add("header__nav--open");
  menuButton.classList.add("header__burger--active");

  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Закрити меню");

  lockPageScroll();
};

const closeHeaderMenu = () => {
  const { menu, menuButton } = getHeaderMenuElements();

  if (!menu || !menuButton) {
    return;
  }

  menu.classList.remove("header__nav--open");
  menuButton.classList.remove("header__burger--active");

  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Відкрити меню");

  unlockPageScroll(300);
};

const toggleHeaderMenu = () => {
  if (isHeaderMenuOpen()) {
    closeHeaderMenu();
    return;
  }

  openHeaderMenu();
};

/* ================= GALLERY LIGHTBOX ================= */

const showGalleryImage = (imageIndex) => {
  const galleryLinks = getGalleryLinks();
  const lightbox = getGalleryLightbox();

  if (!lightbox || galleryLinks.length === 0) {
    return;
  }

  const normalizedIndex =
    (imageIndex + galleryLinks.length) % galleryLinks.length;

  const selectedLink = galleryLinks[normalizedIndex];
  const selectedImage = selectedLink.querySelector("img");
  const lightboxImage = lightbox.querySelector(".gallery-lightbox__image");

  if (!selectedImage || !lightboxImage) {
    return;
  }

  pageState.galleryIndex = normalizedIndex;

  lightboxImage.src = selectedLink.getAttribute("href");
  lightboxImage.alt = selectedImage.alt;
};

const openGalleryLightbox = (galleryLink) => {
  const galleryLinks = getGalleryLinks();
  const lightbox = getGalleryLightbox();

  if (!lightbox || !galleryLink || galleryLinks.length === 0) {
    return;
  }

  const selectedIndex = galleryLinks.indexOf(galleryLink);

  if (selectedIndex < 0) {
    return;
  }

  pageState.lastFocusedElement = galleryLink;

  showGalleryImage(selectedIndex);
  lockPageScroll();

  requestAnimationFrame(() => {
    lightbox.classList.add("gallery-lightbox--open");
    lightbox.setAttribute("aria-hidden", "false");
  });

  window.setTimeout(() => {
    lightbox.querySelector(".gallery-lightbox__close")?.focus();
  }, 350);
};

const openFirstGalleryImage = () => {
  const firstGalleryLink = getGalleryLinks()[0];

  if (!firstGalleryLink) {
    return;
  }

  openGalleryLightbox(firstGalleryLink);
};

const showPreviousGalleryImage = () => {
  showGalleryImage(pageState.galleryIndex - 1);
};

const showNextGalleryImage = () => {
  showGalleryImage(pageState.galleryIndex + 1);
};

const closeGalleryLightbox = () => {
  const lightbox = getGalleryLightbox();

  if (!lightbox || !isGalleryLightboxOpen()) {
    return;
  }

  const lightboxImage = lightbox.querySelector(".gallery-lightbox__image");

  lightbox.classList.remove("gallery-lightbox--open");
  lightbox.setAttribute("aria-hidden", "true");

  unlockPageScroll(350);

  window.setTimeout(() => {
    if (!isGalleryLightboxOpen() && lightboxImage) {
      lightboxImage.src = "";
      lightboxImage.alt = "";
    }
  }, 350);

  pageState.lastFocusedElement?.focus();
};

/* ================= REVIEWS CAROUSEL ================= */

const initReviewsCarousel = () => {
  const reviews = document.querySelector(".reviews");

  if (!reviews || reviews.dataset.carouselInitialized === "true") {
    return;
  }

  const list = reviews.querySelector(".reviews__list");
  const cards = [...reviews.querySelectorAll(".reviews__card")];
  const pagination = reviews.querySelector(".reviews__pagination");
  const previousButton = reviews.querySelector(".reviews__arrow--prev");
  const nextButton = reviews.querySelector(".reviews__arrow--next");

  if (
    !list ||
    cards.length === 0 ||
    !pagination ||
    !previousButton ||
    !nextButton
  ) {
    return;
  }

  reviews.dataset.carouselInitialized = "true";

  let currentPage = 0;
  let scrollTimer;
  let resizeTimer;

  const getCardsPerPage = () => {
    if (window.innerWidth >= 900) {
      return 3;
    }

    if (window.innerWidth >= 640) {
      return 2;
    }

    return 1;
  };

  const getPagesCount = () => {
    return Math.ceil(cards.length / getCardsPerPage());
  };

  const updateActiveDot = () => {
    const dots = [...pagination.querySelectorAll(".reviews__dot")];

    dots.forEach((dot, index) => {
      const isActive = index === currentPage;

      dot.classList.toggle("reviews__dot--active", isActive);

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  };

  const updateArrowState = () => {
    const lastPageIndex = getPagesCount() - 1;

    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage === lastPageIndex;
  };

  const scrollToPage = (pageIndex, behavior = "smooth") => {
    const pagesCount = getPagesCount();

    currentPage = Math.max(0, Math.min(pageIndex, pagesCount - 1));

    const cardsPerPage = getCardsPerPage();
    const targetCard = cards[currentPage * cardsPerPage];

    if (!targetCard) {
      return;
    }

    list.scrollTo({
      left: targetCard.offsetLeft - list.offsetLeft,
      behavior,
    });

    updateActiveDot();
    updateArrowState();
  };

  const createPagination = () => {
    const pagesCount = getPagesCount();

    pagination.innerHTML = "";

    for (let index = 0; index < pagesCount; index += 1) {
      const dot = document.createElement("button");

      dot.className = "reviews__dot";
      dot.type = "button";

      dot.setAttribute(
        "aria-label",
        `Показати групу відгуків ${index + 1}`,
      );

      dot.addEventListener("click", () => {
        scrollToPage(index);
      });

      pagination.append(dot);
    }

    currentPage = Math.min(currentPage, pagesCount - 1);

    updateActiveDot();
    updateArrowState();
  };

  const updatePageAfterScroll = () => {
    const cardsPerPage = getCardsPerPage();

    let nearestCardIndex = 0;
    let smallestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardPosition = card.offsetLeft - list.offsetLeft;
      const distance = Math.abs(cardPosition - list.scrollLeft);

      if (distance < smallestDistance) {
        smallestDistance = distance;
        nearestCardIndex = index;
      }
    });

    currentPage = Math.round(nearestCardIndex / cardsPerPage);
    currentPage = Math.min(currentPage, getPagesCount() - 1);

    updateActiveDot();
    updateArrowState();
  };

  list.addEventListener("scroll", () => {
    window.clearTimeout(scrollTimer);

    scrollTimer = window.setTimeout(() => {
      updatePageAfterScroll();
    }, 100);
  });

  previousButton.addEventListener("click", () => {
    scrollToPage(currentPage - 1);
  });

  nextButton.addEventListener("click", () => {
    scrollToPage(currentPage + 1);
  });

  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(() => {
      createPagination();
      scrollToPage(currentPage, "auto");
    }, 150);
  });

  createPagination();
  scrollToPage(0, "auto");
};

/* ================= PAGE INITIALIZATION ================= */

const initPage = () => {
  setBookingMinimumDate();
  initReviewsCarousel();
};

/* ================= GLOBAL CLICK EVENTS ================= */

document.addEventListener("click", (event) => {
  const galleryOpenLink = event.target.closest("[data-gallery-open]");
  const galleryFirstButton = event.target.closest("[data-gallery-first]");
  const galleryPreviousButton = event.target.closest("[data-gallery-prev]");
  const galleryNextButton = event.target.closest("[data-gallery-next]");
  const galleryCloseButton = event.target.closest("[data-gallery-close]");

  const menuButton = event.target.closest("[data-menu-button]");
  const menuLink = event.target.closest(".header__link");

  const bookingOpenButton = event.target.closest("[data-booking-open]");
  const bookingCloseButton = event.target.closest("[data-booking-close]");

  if (galleryOpenLink) {
    event.preventDefault();
    openGalleryLightbox(galleryOpenLink);
    return;
  }

  if (galleryFirstButton) {
    openFirstGalleryImage();
    return;
  }

  if (galleryPreviousButton) {
    showPreviousGalleryImage();
    return;
  }

  if (galleryNextButton) {
    showNextGalleryImage();
    return;
  }

  if (galleryCloseButton) {
    closeGalleryLightbox();
    return;
  }

  if (menuButton) {
    toggleHeaderMenu();
    return;
  }

  if (menuLink) {
    closeHeaderMenu();
  }

  if (bookingOpenButton) {
    event.preventDefault();

    closeHeaderMenu();
    openBookingModal(bookingOpenButton);

    return;
  }

  if (bookingCloseButton) {
    closeBookingModal();
  }
});

/* ================= KEYBOARD EVENTS ================= */

document.addEventListener("keydown", (event) => {
  if (isGalleryLightboxOpen()) {
    if (event.key === "Escape") {
      closeGalleryLightbox();
      return;
    }

    if (event.key === "ArrowLeft") {
      showPreviousGalleryImage();
      return;
    }

    if (event.key === "ArrowRight") {
      showNextGalleryImage();
    }

    return;
  }

  if (event.key !== "Escape") {
    return;
  }

  if (isBookingModalOpen()) {
    closeBookingModal();
    return;
  }

  if (isHeaderMenuOpen()) {
    closeHeaderMenu();
  }
});

/* ================= FORM EVENTS ================= */

document.addEventListener("submit", handleBookingFormSubmit);

/* ================= HTMX INITIALIZATION ================= */

document.addEventListener("DOMContentLoaded", initPage);

document.body.addEventListener("htmx:afterSwap", initPage);

/* ================= WINDOW EVENTS ================= */

window.addEventListener("resize", () => {
  if (window.innerWidth >= 900 && isHeaderMenuOpen()) {
    closeHeaderMenu();
  }
});