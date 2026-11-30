/**
 * Freefire.vip - Smooth Multi-Phase Controller & AdBlueMedia Locker Trigger
 */

(function () {
    'use strict';

    // --- State ---
    var state = {
        playerId: '',
        platform: 'أندرويد (Android)',
        pack: '5,345 جوهرة'
    };

    // --- Safe Storage Helpers ---
    function safeGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function safeSet(key, val) {
        try { localStorage.setItem(key, val); } catch (e) { /* ignored */ }
    }

    // --- Theme Toggle ---
    function applyTheme(dark) {
        var icon = document.getElementById('themeIcon');
        var text = document.getElementById('themeText');
        if (dark) {
            document.body.classList.add('dark-theme');
            if (icon) icon.textContent = '☀️';
            if (text) text.textContent = 'الوضع الفاتح';
        } else {
            document.body.classList.remove('dark-theme');
            if (icon) icon.textContent = '🌙';
            if (text) text.textContent = 'الوضع الداكن';
        }
    }

    function toggleTheme() {
        var isDark = !document.body.classList.contains('dark-theme');
        applyTheme(isDark);
        safeSet('ff_theme_pref', isDark ? 'dark' : 'light');
    }

    // --- Phase Helpers ---
    function updateTracker(activePhase) {
        for (var i = 1; i <= 4; i++) {
            var pill = document.getElementById('trackerStep' + i);
            if (!pill) continue;
            pill.classList.remove('active', 'done');
            if (i < activePhase) {
                pill.classList.add('done');
            } else if (i === activePhase) {
                pill.classList.add('active');
            }
        }
    }

    function unlockAndScrollTo(phaseNum) {
        var el = document.getElementById('phase' + phaseNum);
        if (!el) return;

        el.classList.remove('phase-locked', 'phase-completed');
        el.classList.add('phase-active');

        var statusTag = el.querySelector('.phase-status-tag');
        if (statusTag) statusTag.textContent = 'الخطوة الحالية';

        updateTracker(phaseNum);

        // Smooth scroll after reveal frame
        requestAnimationFrame(function () {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    }

    function markPhaseDone(phaseNum, doneLabel) {
        var el = document.getElementById('phase' + phaseNum);
        if (!el) return;
        el.classList.remove('phase-active', 'phase-locked');
        el.classList.add('phase-completed');
        var statusTag = el.querySelector('.phase-status-tag');
        if (statusTag) statusTag.textContent = doneLabel || 'تم ✓';
    }

    // --- Phase 1: Player ID ---
    function handleIdInput() {
        var input = document.getElementById('playerIdInput');
        var icon = document.getElementById('idStatusIcon');
        var err = document.getElementById('idErrorMsg');
        if (!input) return;

        var val = input.value.trim();
        if (err) err.style.display = 'none';
        input.classList.remove('input-error');

        if (val.length >= 6) {
            if (icon) { icon.textContent = '✅'; }
        } else {
            if (icon) { icon.textContent = '🆔'; }
        }
    }

    function submitPhase1() {
        var input = document.getElementById('playerIdInput');
        var err = document.getElementById('idErrorMsg');
        if (!input) return;

        var val = input.value.trim();
        if (val.length < 5) {
            if (err) err.style.display = 'block';
            input.classList.add('input-error');
            input.focus();
            return;
        }

        state.playerId = val;
        markPhaseDone(1, 'ID: ' + val + ' ✓');
        unlockAndScrollTo(2);
    }

    // --- Phase 2: Platform Selection ---
    function selectPlatform(cardEl, platformName) {
        var cards = document.querySelectorAll('.platform-card');
        for (var i = 0; i < cards.length; i++) {
            cards[i].classList.remove('selected');
        }
        if (cardEl) cardEl.classList.add('selected');

        state.platform = platformName;
        markPhaseDone(2, platformName + ' ✓');
        unlockAndScrollTo(3);
    }

    // --- Phase 3: Pack Selection & Send Prize ---
    function selectPack(cardEl, packName) {
        var cards = document.querySelectorAll('.pack-card');
        for (var i = 0; i < cards.length; i++) {
            cards[i].classList.remove('selected');
        }
        if (cardEl) cardEl.classList.add('selected');
        state.pack = packName;
    }

    function submitPhase3() {
        // Ensure ID is captured even if edited later
        var input = document.getElementById('playerIdInput');
        if (input && input.value.trim().length >= 5) {
            state.playerId = input.value.trim();
        }

        var sumId = document.getElementById('summaryPlayerId');
        var sumPlat = document.getElementById('summaryPlatform');
        var sumPack = document.getElementById('summaryPack');

        if (sumId) sumId.textContent = state.playerId || '—';
        if (sumPlat) sumPlat.textContent = state.platform;
        if (sumPack) sumPack.textContent = state.pack;

        markPhaseDone(3, state.pack + ' ✓');
        unlockAndScrollTo(4);
    }

    // --- Phase 4: Trigger AdBlueMedia Content Locker ---
    function triggerContentLocker() {
        var blockerNote = document.getElementById('lockerNoticeMsg');
        if (blockerNote) blockerNote.style.display = 'none';

        if (typeof window.xfLock === 'function') {
            window.xfLock();
        } else if (typeof window.CPABuildLock === 'function') {
            window.CPABuildLock();
        } else if (window.xfContentLocker && typeof window.xfContentLocker.openLocker === 'function') {
            window.xfContentLocker.openLocker();
        } else {
            // Shown only if external AdBlueMedia script was blocked by an ad-blocker
            if (blockerNote) blockerNote.style.display = 'block';
        }
    }

    // --- AdBlueMedia Completion Callback ---
    window.xfComplete = function () {
        var box = document.getElementById('completionBox');
        if (box) box.classList.add('show');
        markPhaseDone(4, 'مكتمل ✅');
    };
    window.CPABuildComplete = window.xfComplete;

    // --- Expose Global Handlers for Inline/Accessible Calls ---
    window.toggleTheme = toggleTheme;
    window.handleIdInput = handleIdInput;
    window.submitPhase1 = submitPhase1;
    window.selectPlatform = selectPlatform;
    window.selectPack = selectPack;
    window.submitPhase3 = submitPhase3;
    window.triggerContentLocker = triggerContentLocker;

    // --- Initialize ---
    function init() {
        var saved = safeGet('ff_theme_pref');
        applyTheme(saved === 'dark');
        updateTracker(1);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
