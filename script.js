
document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       1. DETAILS MODAL
    ========================================= */

    const modal = document.getElementById("detailsModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalText = document.getElementById("modalText");

    const closeButton = document.getElementById("closeModal");
    const modalCloseButton = document.getElementById("modalCloseButton");

    const speakArticle = document.getElementById("speakArticle");
    const stopArticleAudio = document.getElementById("stopArticleAudio");

    function openModal(title, content) {

        if (!modal || !modalTitle || !modalText) return;

        modalTitle.textContent = title;
        modalText.textContent = content;

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";
    }

    function closeModal() {

        if (!modal) return;

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    }

    document.querySelectorAll(".details-btn").forEach(function (button) {

        button.addEventListener("click", function () {

            const title = button.getAttribute("data-title");
            const content = button.getAttribute("data-content");

            openModal(
                title || "التفاصيل",
                content || "لا توجد تفاصيل متاحة."
            );

        });

    });

    if (closeButton) {
        closeButton.addEventListener("click", closeModal);
    }

    if (modalCloseButton) {
        modalCloseButton.addEventListener("click", closeModal);
    }

    if (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                closeModal();
            }

        });

    }


    /* =========================================
       2. AUDIO READER
    ========================================= */

    if (speakArticle) {

        speakArticle.addEventListener("click", function () {

            if (!("speechSynthesis" in window)) {
                alert("المتصفح لا يدعم تشغيل الصوت.");
                return;
            }

            const title = modalTitle?.textContent || "";
            const content = modalText?.textContent || "";

            if (!content.trim()) {
                alert("لا يوجد نص لتشغيله.");
                return;
            }

            window.speechSynthesis.cancel();

            const speech = new SpeechSynthesisUtterance(
                title + ". " + content
            );

            speech.lang = "ar-EG";
            speech.rate = 0.9;
            speech.pitch = 1;

            window.speechSynthesis.speak(speech);

        });

    }

    if (stopArticleAudio) {

        stopArticleAudio.addEventListener("click", function () {

            if ("speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }

        });

    }


    /* =========================================
       3. MOBILE MENU
    ========================================= */

    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");

    if (menuToggle && navbar) {

        menuToggle.addEventListener("click", function () {

            navbar.classList.toggle("active");

            const isOpen = navbar.classList.contains("active");

            menuToggle.setAttribute("aria-expanded", isOpen);

            menuToggle.textContent = isOpen ? "✕" : "☰";

        });

        navbar.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                navbar.classList.remove("active");

                menuToggle.setAttribute("aria-expanded", "false");

                menuToggle.textContent = "☰";

            });

        });

    }


    /* =========================================
       4. DARK / LIGHT THEME
    ========================================= */

    const themeToggle = document.getElementById("themeToggle");

    let savedTheme = localStorage.getItem("museumTheme") || "dark";

    function changeTheme(theme) {

        document.body.classList.toggle(
            "light-theme",
            theme === "light"
        );

        if (themeToggle) {
            themeToggle.textContent = theme === "light" ? "☾" : "☀";
        }

        localStorage.setItem("museumTheme", theme);

    }

    if (themeToggle) {

        themeToggle.addEventListener("click", function () {

            savedTheme = document.body.classList.contains("light-theme")
                ? "dark"
                : "light";

            changeTheme(savedTheme);

        });

    }

    changeTheme(savedTheme);


    /* =========================================
       5. SEARCH
    ========================================= */

    const searchInput = document.getElementById("siteSearch");
    const searchButton = document.getElementById("searchButton");
    const searchStatus = document.getElementById("searchStatus");

    const allCards = Array.from(
        document.querySelectorAll(".card")
    );

    let favoritesOnly = false;

    function normalizeText(text) {

        return text
            .toLowerCase()
            .replace(/[أإآ]/g, "ا")
            .replace(/ة/g, "ه")
            .replace(/ى/g, "ي")
            .trim();

    }

    function searchCards() {

        if (!searchInput) return;

        const searchValue = normalizeText(searchInput.value);

        let visibleCount = 0;

        allCards.forEach(function (card) {

            const title =
                card.querySelector("h3")?.textContent || "";

            const description =
                card.querySelector("p")?.textContent || "";

            const detailsButton =
                card.querySelector(".details-btn");

            const details = detailsButton
                ? detailsButton.getAttribute("data-content") || ""
                : "";

            const searchableText = normalizeText(
                title + " " + description + " " + details
            );

            const matchesSearch =
                searchableText.includes(searchValue);

            const isFavorite =
                card.classList.contains("favorite");

            const matchesFavorite =
                !favoritesOnly || isFavorite;

            const shouldShow =
                matchesSearch && matchesFavorite;

            card.classList.toggle(
                "hidden-card",
                !shouldShow
            );

            if (shouldShow) {
                visibleCount++;
            }

        });

        if (searchStatus) {

            if (searchValue) {

                searchStatus.textContent = visibleCount > 0
                    ? `تم العثور على ${visibleCount} نتيجة`
                    : "لم يتم العثور على نتائج.";

            } else if (favoritesOnly) {

                searchStatus.textContent =
                    `عدد العناصر المفضلة: ${visibleCount}`;

            } else {

                searchStatus.textContent = "";

            }

        }

    }

    if (searchInput) {

        searchInput.addEventListener("input", searchCards);

        searchInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter") {
                searchCards();
            }

        });

    }

    if (searchButton) {
        searchButton.addEventListener("click", searchCards);
    }


    /* =========================================
       6. FAVORITES
    ========================================= */

    const showFavoritesButton =
        document.getElementById("showFavorites");

    const showAllButton =
        document.getElementById("showAllCards");

    let savedFavorites = [];

    try {

        savedFavorites = JSON.parse(
            localStorage.getItem("museumFavorites") || "[]"
        );

        if (!Array.isArray(savedFavorites)) {
            savedFavorites = [];
        }

    } catch (error) {

        savedFavorites = [];

    }

    function saveFavorites() {

        localStorage.setItem(
            "museumFavorites",
            JSON.stringify(savedFavorites)
        );

    }

    function updateFavoriteButtons() {

        allCards.forEach(function (card, index) {

            const title =
                card.querySelector("h3")?.textContent ||
                `card-${index}`;

            const isFavorite =
                savedFavorites.includes(title);

            card.classList.toggle("favorite", isFavorite);

            const favoriteButton =
                card.querySelector(".favorite-btn");

            if (favoriteButton) {

                favoriteButton.classList.toggle(
                    "active",
                    isFavorite
                );

                favoriteButton.textContent =
                    isFavorite ? "★" : "☆";

                favoriteButton.setAttribute(
                    "aria-pressed",
                    isFavorite ? "true" : "false"
                );

            }

        });

    }

    allCards.forEach(function (card) {

        let favoriteButton =
            card.querySelector(".favorite-btn");

        if (!favoriteButton) {

            favoriteButton = document.createElement("button");

            favoriteButton.type = "button";
            favoriteButton.className = "favorite-btn";

            favoriteButton.setAttribute(
                "aria-label",
                "إضافة إلى المفضلة"
            );

            card.appendChild(favoriteButton);

        }

        favoriteButton.addEventListener("click", function () {

            const title =
                card.querySelector("h3")?.textContent || "";

            if (savedFavorites.includes(title)) {

                savedFavorites = savedFavorites.filter(
                    function (item) {
                        return item !== title;
                    }
                );

            } else {

                savedFavorites.push(title);

            }

            saveFavorites();

            updateFavoriteButtons();

            if (favoritesOnly) {
                searchCards();
            }

        });

    });

    updateFavoriteButtons();

    if (showFavoritesButton) {

        showFavoritesButton.addEventListener("click", function () {

            favoritesOnly = true;

            searchCards();

            document.querySelector(".quick-tools")?.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }

    if (showAllButton) {

        showAllButton.addEventListener("click", function () {

            favoritesOnly = false;

            if (searchInput) {
                searchInput.value = "";
            }

            searchCards();

        });

    }


    /* =========================================
       7. INTERACTIVE EGYPT MAP
    ========================================= */

    const mapRegions =
        document.querySelectorAll(".map-region");

    const mapRegionTitle =
        document.getElementById("mapRegionTitle");

    const mapRegionText =
        document.getElementById("mapRegionText");

    mapRegions.forEach(function (region) {

        region.addEventListener("click", function () {

            mapRegions.forEach(function (item) {
                item.classList.remove("active");
            });

            region.classList.add("active");

            const title =
                region.getAttribute("data-region");

            const info =
                region.getAttribute("data-info");

            if (mapRegionTitle) {
                mapRegionTitle.textContent = title;
            }

            if (mapRegionText) {
                mapRegionText.textContent = info;
            }

        });

    });


    /* =========================================
       8. ARTIFACT COMPARISON
    ========================================= */

    const monumentOne =
        document.getElementById("monumentOne");

    const monumentTwo =
        document.getElementById("monumentTwo");

    const compareMonuments =
        document.getElementById("compareMonuments");

    const comparisonResults =
        document.getElementById("comparisonResults");

    const monuments = {

        khufu: {
            name: "هرم خوفو",
            period: "الدولة القديمة - الأسرة الرابعة",
            location: "هضبة الجيزة",
            type: "هرم ملكي",
            purpose: "مقبرة ملكية",
            description: "أكبر أهرامات الجيزة، ويُنسب بناؤه إلى الملك خوفو."
        },

        kefren: {
            name: "هرم خفرع",
            period: "الدولة القديمة - الأسرة الرابعة",
            location: "هضبة الجيزة",
            type: "هرم ملكي",
            purpose: "مقبرة ملكية",
            description: "أحد أهرامات الجيزة، ويُنسب بناؤه إلى الملك خفرع."
        },

        menkaure: {
            name: "هرم منقرع",
            period: "الدولة القديمة - الأسرة الرابعة",
            location: "هضبة الجيزة",
            type: "هرم ملكي",
            purpose: "مقبرة ملكية",
            description: "أصغر الأهرامات الثلاثة الرئيسية في هضبة الجيزة."
        },

        abuSimbel: {
            name: "معبد أبو سمبل",
            period: "الدولة الحديثة - الأسرة التاسعة عشرة",
            location: "أسوان",
            type: "معبد صخري",
            purpose: "معبد ديني وملكي",
            description: "معبد بناه الملك رمسيس الثاني، ويتميز بواجهته الضخمة وتماثيله الشهيرة."
        },

        karnak: {
            name: "معبد الكرنك",
            period: "عصور مصر القديمة المختلفة",
            location: "الأقصر",
            type: "مجمع معابد",
            purpose: "مركز ديني لعبادة آمون وغيره من المعبودات",
            description: "مجمع أثري ضخم يضم معابد وأعمدة ومسلات ومنشآت تاريخية."
        },

        hatshepsut: {
            name: "معبد حتشبسوت",
            period: "الدولة الحديثة - الأسرة الثامنة عشرة",
            location: "الدير البحري - الأقصر",
            type: "معبد جنائزي",
            purpose: "معبد جنائزي للملكة حتشبسوت",
            description: "معبد مميز بتصميمه المدرج وشرفاته المتدرجة."
        }

    };

    if (
        compareMonuments &&
        monumentOne &&
        monumentTwo &&
        comparisonResults
    ) {

        compareMonuments.addEventListener("click", function () {

            const first =
                monuments[monumentOne.value];

            const second =
                monuments[monumentTwo.value];

            if (!first || !second) {

                comparisonResults.textContent =
                    "من فضلك اختر أثرين للمقارنة.";

                return;

            }

            if (monumentOne.value === monumentTwo.value) {

                comparisonResults.innerHTML = `
                    <div class="comparison-placeholder">
                        <h3>اختر أثرين مختلفين</h3>
                        <p>لا يمكن مقارنة الأثر بنفسه.</p>
                    </div>
                `;

                return;

            }

            comparisonResults.innerHTML = `
                <div class="comparison-grid">

                    <div class="comparison-item">

                        <h3>${first.name}</h3>

                        <p>
                            <strong>العصر:</strong>
                            ${first.period}
                        </p>

                        <p>
                            <strong>الموقع:</strong>
                            ${first.location}
                        </p>

                        <p>
                            <strong>النوع:</strong>
                            ${first.type}
                        </p>

                        <p>
                            <strong>الغرض:</strong>
                            ${first.purpose}
                        </p>

                        <p>${first.description}</p>

                    </div>

                    <div class="comparison-item">

                        <h3>${second.name}</h3>

                        <p>
                            <strong>العصر:</strong>
                            ${second.period}
                        </p>

                        <p>
                            <strong>الموقع:</strong>
                            ${second.location}
                        </p>

                        <p>
                            <strong>النوع:</strong>
                            ${second.type}
                        </p>

                        <p>
                            <strong>الغرض:</strong>
                            ${second.purpose}
                        </p>

                        <p>${second.description}</p>

                    </div>

                </div>
            `;

            comparisonResults.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }


    /* =========================================
       9. ON THIS DAY IN EGYPTIAN HISTORY
    ========================================= */

    const todayDate =
        document.getElementById("todayDate");

    const dailyEventTitle =
        document.getElementById("dailyEventTitle");

    const dailyEventText =
        document.getElementById("dailyEventText");

    const todayEventYear =
        document.getElementById("todayEventYear");

    const today = new Date();

    const month = today.getMonth() + 1;
    const day = today.getDate();

    const formattedDate = today.toLocaleDateString("ar-EG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    if (todayDate) {
        todayDate.textContent = formattedDate;
    }

    const historicalEvents = {

        "1-25": {
            title: "عيد الشرطة المصرية",
            year: "1952",
            text: "يوافق هذا اليوم ذكرى معركة الإسماعيلية التي أصبحت رمزًا لتضحيات رجال الشرطة المصرية."
        },

        "3-21": {
            title: "عيد الأم في مصر",
            year: "1956",
            text: "بدأ الاحتفال بعيد الأم في مصر في هذا التاريخ، تكريمًا لدور الأم في المجتمع."
        },

        "4-25": {
            title: "عيد تحرير سيناء",
            year: "1982",
            text: "يوافق هذا اليوم ذكرى استرداد مصر لسيناء ورفع العلم المصري عليها."
        },

        "7-23": {
            title: "ذكرى ثورة يوليو",
            year: "1952",
            text: "شهد هذا اليوم قيام ثورة يوليو التي أحدثت تغييرات سياسية واجتماعية مهمة في تاريخ مصر."
        },

        "10-6": {
            title: "ذكرى انتصارات أكتوبر",
            year: "1973",
            text: "يوافق هذا اليوم ذكرى حرب أكتوبر التي مثّلت محطة مهمة في التاريخ المصري الحديث."
        },

        "10-24": {
            title: "عيد المقاومة الشعبية بالسويس",
            year: "1973",
            text: "يُحيي هذا اليوم ذكرى مقاومة أهالي السويس خلال حرب أكتوبر."
        },

        "12-23": {
            title: "عيد النصر",
            year: "1956",
            text: "يوافق هذا اليوم ذكرى جلاء القوات المعتدية عن مدينة بورسعيد بعد أزمة السويس."
        }

    };

    const eventKey = `${month}-${day}`;

    const todayEvent =
        historicalEvents[eventKey];

    if (todayEvent) {

        if (dailyEventTitle) {
            dailyEventTitle.textContent = todayEvent.title;
        }

        if (dailyEventText) {
            dailyEventText.textContent = todayEvent.text;
        }

        if (todayEventYear) {
            todayEventYear.textContent = todayEvent.year;
        }

    } else {

        if (dailyEventTitle) {
            dailyEventTitle.textContent =
                "اكتشف حدثًا من تاريخ مصر";
        }

        if (dailyEventText) {
            dailyEventText.textContent =
                "لا يوجد حدث مسجل في موسوعتنا لهذا اليوم حاليًا. استكشف أقسام المتحف لاكتشاف المزيد من تاريخ مصر.";
        }

        if (todayEventYear) {
            todayEventYear.textContent =
                "المتحف المصري الرقمي";
        }

    }


    /* =========================================
       10. IMAGE GALLERY
    ========================================= */

    const galleryModal =
        document.getElementById("galleryModal");

    const galleryModalImage =
        document.getElementById("galleryModalImage");

    const galleryCaption =
        document.getElementById("galleryCaption");

    const closeGallery =
        document.getElementById("closeGallery");

    document.querySelectorAll(".gallery-item").forEach(function (item) {

        item.addEventListener("click", function () {

            const image =
                item.getAttribute("data-image");

            const caption =
                item.getAttribute("data-caption");

            if (!galleryModal || !galleryModalImage || !image) {
                return;
            }

            galleryModalImage.src = image;

            galleryModalImage.alt =
                caption || "صورة من معرض المتحف";

            if (galleryCaption) {
                galleryCaption.textContent = caption || "";
            }

            galleryModal.classList.add("active");

            galleryModal.setAttribute("aria-hidden", "false");

            document.body.style.overflow = "hidden";

        });

    });

    function closeGalleryModal() {

        if (!galleryModal) return;

        galleryModal.classList.remove("active");

        galleryModal.setAttribute("aria-hidden", "true");

        if (galleryModalImage) {
            galleryModalImage.src = "";
        }

        document.body.style.overflow = "";

    }

    if (closeGallery) {
        closeGallery.addEventListener("click", closeGalleryModal);
    }

    if (galleryModal) {

        galleryModal.addEventListener("click", function (event) {

            if (event.target === galleryModal) {
                closeGalleryModal();
            }

        });

    }


    /* =========================================
       11. BACK TO TOP
    ========================================= */

    const backToTop =
        document.getElementById("backToTop");

    window.addEventListener("scroll", function () {

        if (!backToTop) return;

        backToTop.classList.toggle(
            "show",
            window.scrollY > 400
        );

    });

    if (backToTop) {

        backToTop.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }


    /* =========================================
       12. REVEAL ANIMATION
    ========================================= */

    const revealElements = document.querySelectorAll(
        ".intro, .section-heading, .card, .about-section, .sources-section, .quick-tools, .map-container, .timeline-item, .gallery-item, .feature-section, .hieroglyph-card, .today-card, .daily-history-section, .comparison-section, .symbols-section, .symbol-card"
    );

    revealElements.forEach(function (element) {

        element.classList.add("reveal");

    });

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("show");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

        revealElements.forEach(function (element) {
            observer.observe(element);
        });

    } else {

        revealElements.forEach(function (element) {
            element.classList.add("show");
        });

    }


    /* =========================================
       13. KEYBOARD SHORTCUTS
    ========================================= */

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeModal();

            closeGalleryModal();

            if (navbar && menuToggle) {

                navbar.classList.remove("active");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

                menuToggle.textContent = "☰";

            }

        }

    });


    /* =========================================
       14. INITIALIZATION
    ========================================= */

    console.log(
        "Egyptian Digital Museum Loaded Successfully"
    );

});
