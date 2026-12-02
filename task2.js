/* ============================================================
   Задание II. Арена испытаний — вариант 4
   Все операции с массивом выполняются вручную: только циклы.
   ============================================================ */
(function () {
    'use strict';

    var SIZE = 15;
    var MIN_VALUE = -20;
    var MAX_VALUE = 50;
    var X_LIMIT = 10000;

    var base = [];
    var working = [];
    var runeNodes = [];
    var generated = false;
    var busy = false;
    var part1Done = false;
    var done1 = false;
    var done2 = false;
    var logRows = {};

    var arena;
    var caption;
    var statsEl;
    var arrayLine;
    var rollBtn;
    var clearBtn;
    var part1Btn;
    var part2Btn;
    var xInput;
    var xField;
    var xError;
    var res1;
    var res1Stats;
    var res1Array;
    var res1Note;
    var res2;
    var res2Stats;
    var res2Array;
    var res2Formula;
    var res2Note;
    var log;
    var logEmpty;
    var logCount;

    /* ---------- Утилиты ---------- */
    function byId(id) {
        return document.getElementById(id);
    }

    function randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function formatArray(arr) {
        var text = '[';
        for (var i = 0; i < arr.length; i += 1) {
            if (i > 0) text += ', ';
            text += String(arr[i]);
        }
        return text + ']';
    }

    /* ---------- Руны ---------- */
    function createRune(index, value) {
        var node = document.createElement('div');
        node.className = 'rune';
        node.dataset.index = String(index);
        node.style.setProperty('--i', String(index));

        var pos = document.createElement('span');
        pos.className = 'rune__pos';
        pos.textContent = String(index + 1);

        var val = document.createElement('span');
        val.className = 'rune__value';

        if (value === null || typeof value === 'undefined') {
            node.classList.add('is-empty');
            node.dataset.sign = 'empty';
            val.textContent = '—';
        } else {
            node.dataset.sign = value < 0 ? 'neg' : (value === 0 ? 'zero' : 'pos');
            val.textContent = String(value);
        }

        node.appendChild(pos);
        node.appendChild(val);
        return node;
    }

    function renderPlaceholder() {
        arena.innerHTML = '';
        runeNodes = [];

        for (var i = 0; i < SIZE; i += 1) {
            var node = createRune(i, null);
            arena.appendChild(node);
            runeNodes[i] = node;
        }

        arena.setAttribute('aria-label', 'Массив ещё не создан');
        caption.textContent = 'Массив ещё не создан · нажмите «Бросить кости»';
        arrayLine.textContent = 'Массив: [ … ]';
        statsEl.innerHTML = '';
    }

    function renderArena(values, captionText) {
        arena.innerHTML = '';
        runeNodes = [];

        for (var i = 0; i < SIZE; i += 1) {
            var node = createRune(i, values[i]);
            arena.appendChild(node);
            runeNodes[i] = node;
        }

        caption.textContent = captionText;
        arrayLine.textContent = 'Массив: ' + formatArray(values);
        arena.setAttribute('aria-label', 'Массив: ' + formatArray(values));
        updateStats(values);
    }

    function updateStats(values) {
        var max = values[0];
        var min = values[0];
        var sum = 0;
        var negatives = 0;

        for (var i = 0; i < values.length; i += 1) {
            if (values[i] > max) max = values[i];
            if (values[i] < min) min = values[i];
            sum += values[i];
            if (values[i] < 0) negatives += 1;
        }

        statsEl.innerHTML =
            '<span>макс <b>' + max + '</b></span>' +
            '<span>мин <b>' + min + '</b></span>' +
            '<span>сумма <b>' + sum + '</b></span>' +
            '<span>отрицательных <b class="is-neg">' + negatives + '</b></span>';
    }

    function setRune(node, value) {
        var valueEl = node.querySelector('.rune__value');
        valueEl.textContent = String(value);
        node.dataset.sign = value < 0 ? 'neg' : (value === 0 ? 'zero' : 'pos');
        node.classList.remove('is-empty');
    }

    /* ---------- Управление кнопками ---------- */
    function syncControls() {
        rollBtn.disabled = busy;
        clearBtn.disabled = busy;
        part1Btn.disabled = busy || !generated || part1Done;
        part2Btn.disabled = busy || !generated;
        part1Btn.textContent = part1Done ? 'Обмен выполнен ✓' : 'Найти максимум и обменять';
    }

    /* ---------- Летопись ---------- */
    function resetLog() {
        log.innerHTML = '';
        if (logEmpty) {
            logEmpty.hidden = false;
            log.appendChild(logEmpty);
        }
        logRows = {};
        done1 = false;
        done2 = false;
        updateLogBadge();
    }

    function updateLogBadge() {
        var count = 0;
        if (done1) count += 1;
        if (done2) count += 1;
        logCount.textContent = count + ' / 2';
    }

    function writeLog(key, number, title, code, tag) {
        var row = logRows[key];

        if (!row) {
            row = document.createElement('div');
            row.className = 'log__row';
            row.innerHTML = '<span class="log__num"></span>' +
                '<div class="log__body"><p class="log__title"></p><code class="log__code"></code></div>' +
                '<span class="log__tag"></span>';
            log.appendChild(row);
            logRows[key] = row;
        }

        row.querySelector('.log__num').textContent = number;
        row.querySelector('.log__title').textContent = title;
        row.querySelector('.log__code').textContent = code;
        row.querySelector('.log__tag').textContent = tag;
        logEmpty.hidden = true;
        log.scrollTop = log.scrollHeight;
    }

    /* ---------- Генерация ---------- */
    function generateArray() {
        if (busy) return;

        base = [];
        working = [];

        for (var i = 0; i < SIZE; i += 1) {
            var value = randomInt(MIN_VALUE, MAX_VALUE);
            base[i] = value;
            working[i] = value;
        }

        generated = true;
        part1Done = false;
        busy = false;

        res1.hidden = true;
        res2.hidden = true;
        clearXError();
        resetLog();
        renderArena(working, 'Исходный массив · бросок костей');
        syncControls();

        GameFX.play('magic');
        GameFX.toast('Кости брошены: 15 рун заняли свои места.', 'magic', '🎲');
    }

    function clearArena() {
        if (busy) return;

        generated = false;
        part1Done = false;
        base = [];
        working = [];
        busy = false;

        res1.hidden = true;
        res2.hidden = true;
        xInput.value = '';
        clearXError();
        resetLog();
        renderPlaceholder();
        syncControls();

        GameFX.toast('Арена очищена. Бросьте кости заново.', 'info', '✦');
    }

    /* ---------- Испытание I ---------- */
    function runPart1() {
        if (!generated || busy || part1Done) return;

        busy = true;
        syncControls();

        var maxIndex = 0;
        for (var i = 1; i < working.length; i += 1) {
            if (working[i] > working[maxIndex]) maxIndex = i;
        }

        var maxValue = working[maxIndex];
        var sixthValue = working[5];
        var sameCell = maxIndex === 5;

        runeNodes[maxIndex].classList.add('is-max');
        runeNodes[5].classList.add('is-sixth');
        caption.textContent = 'Испытание I · максимум ' + maxValue + ' найден на позиции ' + (maxIndex + 1);
        GameFX.play('swap');

        var delay = GameFX.reducedMotion ? 0 : 620;

        window.setTimeout(function () {
            if (!sameCell) {
                var temp = working[maxIndex];
                working[maxIndex] = working[5];
                working[5] = temp;

                setRune(runeNodes[maxIndex], working[maxIndex]);
                setRune(runeNodes[5], working[5]);
            }

            runeNodes[maxIndex].classList.add('is-flip');
            runeNodes[5].classList.add('is-flip');

            runeNodes[maxIndex].classList.remove('is-max');
            runeNodes[5].classList.remove('is-sixth');
            runeNodes[maxIndex].classList.add('is-sixth');
            runeNodes[5].classList.add('is-max');

            window.setTimeout(function () {
                runeNodes[maxIndex].classList.remove('is-flip');
                runeNodes[5].classList.remove('is-flip');
            }, 560);

            res1Stats.innerHTML =
                '<div class="stat">' +
                    '<span class="stat__label">Максимум</span>' +
                    '<span class="stat__value">' + maxValue + '</span>' +
                    '<span class="stat__note">позиция ' + (maxIndex + 1) + '</span>' +
                '</div>' +
                '<div class="stat stat--arcane">' +
                    '<span class="stat__label">Шестой элемент</span>' +
                    '<span class="stat__value">' + sixthValue + '</span>' +
                    '<span class="stat__note">ячейка 6 · индекс 5</span>' +
                '</div>' +
                '<div class="stat stat--emerald">' +
                    '<span class="stat__label">Обмен</span>' +
                    '<span class="stat__value">' + (sameCell ? '=' : '✓') + '</span>' +
                    '<span class="stat__note">' + (sameCell ? 'максимум уже был шестым' : 'максимум теперь в ячейке 6') + '</span>' +
                '</div>';

            res1Array.textContent = 'Массив после обмена: ' + formatArray(working);
            res1Note.textContent = sameCell
                ? 'Максимум уже стоял на шестом месте — массив не изменился. Для второго испытания используется исходная копия массива.'
                : 'Максимум ' + maxValue + ' перешёл на шестое место, а ' + sixthValue + ' — на позицию ' + (maxIndex + 1) + '. Для второго испытания используется исходная копия массива.';
            res1.hidden = false;

            caption.textContent = 'После обмена · максимум в ячейке 6';
            arrayLine.textContent = 'Массив после обмена: ' + formatArray(working);
            arena.setAttribute('aria-label', 'Массив после обмена: ' + formatArray(working));

            writeLog('part1', '01', 'Испытание I · обмен с шестым',
                'Максимум ' + maxValue + ' (позиция ' + (maxIndex + 1) + ') ↔ шестой элемент ' + sixthValue +
                '. ' + formatArray(working), 'I');

            done1 = true;
            updateLogBadge();
            busy = false;
            part1Done = true;
            syncControls();
            GameFX.play('success');
        }, delay);
    }

    /* ---------- Испытание II ---------- */
    function parseX() {
        var raw = xInput.value.trim();

        if (!raw) {
            return { ok: false, message: 'Введите число X — без него руны молчат.' };
        }

        var normalized = raw.replace(/,/g, '.');

        if (!/^[+-]?\d+(\.\d+)?$/.test(normalized)) {
            return { ok: false, message: 'Нужно число, например 10 или −4,5. Без букв и пробелов.' };
        }

        var value = parseFloat(normalized);

        if (!isFinite(value)) {
            return { ok: false, message: 'Не удалось прочитать число. Попробуйте ещё раз.' };
        }

        if (value < -X_LIMIT || value > X_LIMIT) {
            return { ok: false, message: 'Слишком большое число. Допустимый диапазон: от −10 000 до 10 000.' };
        }

        return { ok: true, value: value };
    }

    function showXError(message) {
        xField.classList.add('is-invalid');
        xError.textContent = message;
        xError.classList.add('is-visible');
        xInput.setAttribute('aria-invalid', 'true');
        xInput.focus();
        GameFX.play('error');
    }

    function clearXError() {
        if (!xField) return;
        xField.classList.remove('is-invalid');
        xError.textContent = '';
        xError.classList.remove('is-visible');
        xInput.removeAttribute('aria-invalid');
    }

    function runPart2() {
        if (!generated || busy) return;

        var parsed = parseX();
        if (!parsed.ok) {
            showXError(parsed.message);
            return;
        }

        var x = parsed.value;
        clearXError();
        busy = true;
        syncControls();

        renderArena(base, 'Исходный массив · для испытания II');

        var lessFlags = [];
        var negFlags = [];
        var countLess = 0;
        var product = 1;
        var factorCount = 0;
        var hasNegOdd = false;

        for (var i = 0; i < base.length; i += 1) {
            lessFlags[i] = base[i] < x;
            negFlags[i] = i % 2 === 0 && base[i] < 0;

            if (lessFlags[i]) countLess += 1;

            if (negFlags[i]) {
                product *= base[i];
                factorCount += 1;
                hasNegOdd = true;
            }
        }

        for (var j = 0; j < base.length; j += 1) {
            if (lessFlags[j] && negFlags[j]) {
                runeNodes[j].classList.add('is-less', 'is-negodd', 'is-both');
            } else if (lessFlags[j]) {
                runeNodes[j].classList.add('is-less');
            } else if (negFlags[j]) {
                runeNodes[j].classList.add('is-negodd');
            }
        }

        var productText = hasNegOdd ? String(product) : '—';
        var factors = '';

        if (hasNegOdd) {
            for (var k = 0; k < base.length; k += 1) {
                if (negFlags[k]) {
                    factors += (factors ? ' × ' : '') + '(' + base[k] + ')';
                }
            }
        }

        res2Stats.innerHTML =
            '<div class="stat stat--emerald">' +
                '<span class="stat__label">Меньше X</span>' +
                '<span class="stat__value">' + countLess + '</span>' +
                '<span class="stat__note">X = ' + x + '</span>' +
            '</div>' +
            '<div class="stat stat--arcane">' +
                '<span class="stat__label">Произведение</span>' +
                '<span class="stat__value">' + productText + '</span>' +
                '<span class="stat__note">' + (hasNegOdd ? factorCount + ' чисел на нечётных местах' : 'таких чисел нет') + '</span>' +
            '</div>' +
            '<div class="stat">' +
                '<span class="stat__label">Порог</span>' +
                '<span class="stat__value">' + x + '</span>' +
                '<span class="stat__note">нечётные места: 1, 3, 5…</span>' +
            '</div>';

        res2Array.textContent = 'Исходный массив: ' + formatArray(base);

        if (hasNegOdd) {
            res2Formula.innerHTML = '<span class="neg">' + factors + '</span> = <span class="res">' + product + '</span>';
            res2Note.textContent = 'В произведении участвовало чисел: ' + factorCount +
                '. Нечётные места — 1, 3, 5… (индексы 0, 2, 4…). Условие строгое: число должно быть меньше X.';
        } else {
            res2Formula.innerHTML = '<span class="neg">отрицательных на нечётных местах нет</span>';
            res2Note.textContent = 'Произведение не определено, поэтому в ответе стоит «—». ' +
                'Нечётные места — 1, 3, 5… (индексы 0, 2, 4…). Условие строгое: число должно быть меньше X.';
        }

        res2.hidden = false;

        writeLog('part2', '02', 'Испытание II · воля рун',
            'X = ' + x + ' · меньше X: ' + countLess +
            ' · отрицательные на нечётных местах: ' + (hasNegOdd ? factors + ' = ' + product : 'нет') +
            '. ' + formatArray(base), 'II');

        done2 = true;
        updateLogBadge();
        busy = false;
        syncControls();
        GameFX.play('success');
        GameFX.toast('Руны прочитаны: ' + countLess + ' чисел меньше ' + x + '.', 'success', '🔮');
    }

    /* ---------- Инициализация ---------- */
    function init() {
        arena = byId('arena');
        caption = byId('arenaCaption');
        statsEl = byId('arenaStats');
        arrayLine = byId('arrayLine');
        rollBtn = byId('rollBtn');
        clearBtn = byId('clearBtn');
        part1Btn = byId('part1Btn');
        part2Btn = byId('part2Btn');
        xInput = byId('xInput');
        xField = byId('xField');
        xError = byId('xError');
        res1 = byId('res1');
        res1Stats = byId('res1Stats');
        res1Array = byId('res1Array');
        res1Note = byId('res1Note');
        res2 = byId('res2');
        res2Stats = byId('res2Stats');
        res2Array = byId('res2Array');
        res2Formula = byId('res2Formula');
        res2Note = byId('res2Note');
        log = byId('log');
        logEmpty = byId('logEmpty');
        logCount = byId('logCount');

        rollBtn.addEventListener('click', generateArray);
        clearBtn.addEventListener('click', clearArena);
        part1Btn.addEventListener('click', runPart1);
        part2Btn.addEventListener('click', runPart2);

        xInput.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                runPart2();
            }
        });

        xInput.addEventListener('input', clearXError);

        var picks = document.querySelectorAll('.quick-picks button');
        for (var i = 0; i < picks.length; i += 1) {
            picks[i].addEventListener('click', function () {
                xInput.value = this.dataset.x;
                clearXError();
                xInput.focus();
            });
        }

        renderPlaceholder();
        syncControls();
    }

    init();
}());
