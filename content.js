/**
 * Tesnet Careers Automation Tool
 * Features: Job Tracking, Persistence, Visual Badges
 */

(function () {
    const STORAGE_KEY = 'tesnet_applied_jobs';

    // --- 1. Display Information Banner ---
    const showBanner = () => {
        if (document.querySelector(".tesnet-extension-banner")) return;
        const banner = document.createElement("div");
        banner.className = "tesnet-extension-banner";
        banner.innerHTML = `
            <button class="tesnet-banner-close" onclick="this.parentElement.remove()">&times;</button>
            <div style="font-weight: bold; margin-bottom: 5px;">🟢 תוסף טסנת פעיל</div>
            <hr>
            <div style="margin-top: 5px;">משרות ששלחת אליהן קו"ח יסומנו בירוק עם תאריך ההגשה.</div>
        `;
        document.body.appendChild(banner);
    };

    // --- 2. Persistent Storage Management ---
    const saveJobApplication = (jid) => {
        if (!jid) return;
        let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (!data[jid]) {
            const now = new Date();
            const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
            data[jid] = dateStr;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    };

    // --- 3. UI Updater ---
    const markAsApplied = (jobElement, date) => {
        jobElement.classList.add("job-applied-tesnet");
        jobElement.setAttribute('data-applied-info', `קו"ח נשלחו בתאריך\n${date}`);
    };

    // --- 4. Main Processing Logic ---
    const processJobs = () => {
        // בטסנת כל משרה נמצאת בתוך .item-wrap
        const jobCards = document.querySelectorAll(".item-wrap");
        const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

        jobCards.forEach((card) => {
            const applyBtn = card.querySelector(".btn.popup-job");
            if (!applyBtn) return;

            // שליפת מזהה המשרה מהאטריביוט הייעודי של האתר
            const jid = applyBtn.getAttribute("data-job-code")?.trim();

            // שחזור מצב קיים מהזיכרון
            if (jid && storedData[jid]) {
                markAsApplied(card, storedData[jid]);
            }

            // האזנה ללחיצה על כפתור השליחה
            if (applyBtn.dataset.clickBound !== "true") {
                applyBtn.addEventListener('click', () => {
                    if (jid) {
                        saveJobApplication(jid);
                        const now = new Date();
                        const dateStr = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
                        markAsApplied(card, dateStr);
                    }
                });
                applyBtn.dataset.clickBound = "true";
            }
        });
    };

    // Initialize
    showBanner();
    processJobs();

    // מעקב אחרי שינויים בדף (אם טוענים משרות נוספות ב-AJAX)
    const observer = new MutationObserver(() => {
        processJobs();
    });

    observer.observe(document.body, { childList: true, subtree: true });
})();