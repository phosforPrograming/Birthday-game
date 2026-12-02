/* ============================================================
   ХРОНИКИ АЛЕКСЕЯ — атмосфера: угли, звуки, уведомления
   ============================================================ */
(function () {
    'use strict';

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SOUND_KEY = 'alexey-chronicles-sound';
    var soundEnabled = true;

    try {
        soundEnabled = window.localStorage.getItem(SOUND_KEY) !== 'off';
    } catch (err) {
        soundEnabled = true;
    }

    /* ---------- Угли на фоне ---------- */
    function initEmbers() {
        var canvas = document.getElementById('embers');
        if (!canvas || reducedMotion) return;

        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var width = 0;
        var height = 0;
        var particles = [];
        var count = 44;
        var running = true;
        var lastTime = 0;
        var rafId = null;

        var sprite = document.createElement('canvas');
        sprite.width = 32;
        sprite.height = 32;
        var spriteCtx = sprite.getContext('2d');
        var gradient = spriteCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255, 228, 170, 1)');
        gradient.addColorStop(0.28, 'rgba(255, 190, 105, 0.82)');
        gradient.addColorStop(0.7, 'rgba(255, 140, 45, 0.18)');
        gradient.addColorStop(1, 'rgba(255, 120, 30, 0)');
        spriteCtx.fillStyle = gradient;
        spriteCtx.fillRect(0, 0, 32, 32);

        function makeParticle(initial) {
            return {
                x: Math.random() * width,
                y: initial ? Math.random() * height : height + 12 + Math.random() * 40,
                size: 2 + Math.random() * 9,
                speed: 8 + Math.random() * 26,
                drift: 6 + Math.random() * 18,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.12 + Math.random() * 0.45,
                flicker: 0.4 + Math.random() * 1.4
            };
        }

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var target = Math.max(22, Math.min(60, Math.round((width * height) / 28000)));
            while (particles.length < target) particles.push(makeParticle(true));
            while (particles.length > target) particles.pop();
        }

        function frame(time) {
            if (!running) return;
            var dt = lastTime ? Math.min(time - lastTime, 48) : 16;
            lastTime = time;
            var factor = dt / 1000;

            ctx.clearRect(0, 0, width, height);
            for (var i = 0; i < particles.length; i += 1) {
                var p = particles[i];
                p.y -= p.speed * factor;
                p.x += Math.sin(time * 0.0004 + p.phase) * p.drift * factor;
                p.alpha += Math.sin(time * 0.001 * p.flicker + p.phase) * 0.0012;

                if (p.y < -20 || p.x < -30 || p.x > width + 30) {
                    particles[i] = makeParticle(false);
                    continue;
                }

                var alpha = Math.max(0.04, Math.min(0.7, p.alpha));
                ctx.globalAlpha = alpha;
                ctx.drawImage(sprite, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
            }
            ctx.globalAlpha = 1;
            rafId = window.requestAnimationFrame(frame);
        }

        function start() {
            if (rafId !== null) return;
            running = true;
            lastTime = 0;
            rafId = window.requestAnimationFrame(frame);
        }

        function stop() {
            running = false;
            if (rafId !== null) window.cancelAnimationFrame(rafId);
            rafId = null;
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });
        start();

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        });
    }

    /* ---------- Звук (WebAudio, без файлов) ---------- */
    var audio = null;

    function ensureAudio() {
        if (!soundEnabled) return null;
        var AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        if (!audio) {
            try {
                audio = new AudioCtor();
            } catch (err) {
                return null;
            }
        }
        if (audio.state === 'suspended') audio.resume();
        return audio;
    }

    function tone(freq, duration, type, volume, delay, endFreq) {
        var ac = ensureAudio();
        if (!ac) return;
        var start = ac.currentTime + (delay || 0);
        var osc = ac.createOscillator();
        var gain = ac.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, start);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume || 0.04, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(start);
        osc.stop(start + duration + 0.03);
    }

    var SFX = {
        click: function () {
            tone(540, 0.055, 'triangle', 0.022, 0, 680);
        },
        success: function () {
            tone(523.25, 0.16, 'sine', 0.038, 0);
            tone(659.25, 0.16, 'sine', 0.034, 0.07);
            tone(783.99, 0.22, 'sine', 0.04, 0.14);
        },
        magic: function () {
            tone(392, 0.18, 'sine', 0.03, 0, 520);
            tone(587.33, 0.18, 'sine', 0.028, 0.06, 700);
            tone(880, 0.24, 'sine', 0.026, 0.12, 1046.5);
        },
        coin: function () {
            tone(988, 0.07, 'square', 0.018, 0, 1245);
            tone(1318.5, 0.12, 'sine', 0.03, 0.06);
        },
        error: function () {
            tone(196, 0.16, 'sawtooth', 0.028, 0, 130);
            tone(146.83, 0.2, 'triangle', 0.025, 0.09, 110);
        },
        swap: function () {
            tone(330, 0.1, 'triangle', 0.026, 0, 220);
            tone(440, 0.12, 'triangle', 0.024, 0.09, 660);
        }
    };

    function play(name) {
        if (!soundEnabled) return;
        var effect = SFX[name];
        if (effect) effect();
    }

    /* ---------- Уведомления ---------- */
    function toast(message, type, icon) {
        var host = document.querySelector('.toasts');
        if (!host) {
            host = document.createElement('div');
            host.className = 'toasts';
            host.setAttribute('aria-live', 'polite');
            document.body.appendChild(host);
        }

        var kind = type || 'info';
        var icons = { success: '✓', error: '✕', magic: '✦', info: '◆' };
        var el = document.createElement('div');
        el.className = 'toast toast--' + kind;

        var iconEl = document.createElement('span');
        iconEl.className = 'toast__icon';
        iconEl.setAttribute('aria-hidden', 'true');
        iconEl.textContent = icon || icons[kind] || icons.info;

        var textEl = document.createElement('span');
        textEl.textContent = message;

        el.appendChild(iconEl);
        el.appendChild(textEl);
        host.appendChild(el);

        window.setTimeout(function () {
            el.classList.add('is-out');
            window.setTimeout(function () {
                if (el.parentNode) el.parentNode.removeChild(el);
            }, 320);
        }, 3400);
    }

    /* ---------- Переключатель звука ---------- */
    function initSoundToggle() {
        var button = document.getElementById('soundToggle');
        if (!button) return;

        function render() {
            button.textContent = soundEnabled ? '🔊' : '🔇';
            button.setAttribute('aria-pressed', String(soundEnabled));
            button.setAttribute('aria-label', soundEnabled ? 'Выключить звук' : 'Включить звук');
            button.title = soundEnabled ? 'Звук включён' : 'Звук выключен';
        }

        button.addEventListener('click', function () {
            soundEnabled = !soundEnabled;
            try {
                window.localStorage.setItem(SOUND_KEY, soundEnabled ? 'on' : 'off');
            } catch (err) {
                /* приватный режим — просто не запоминаем */
            }
            render();
            if (soundEnabled) play('click');
        });

        render();
    }

    /* ---------- Общий клик ---------- */
    function initClickSound() {
        document.addEventListener('click', function (event) {
            var target = event.target;
            if (!target || !target.closest) return;
            if (target.closest('button, .btn, .nav__link, .brand')) play('click');
        }, true);
    }

    initEmbers();
    initSoundToggle();
    initClickSound();

    window.GameFX = {
        play: play,
        toast: toast,
        reducedMotion: reducedMotion
    };
}());
