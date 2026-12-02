/* ============================================================
   Задание I. Инвентарь героя — встроенные функции массивов
   ============================================================ */
(function () {
    'use strict';

    var inventory = ['меч', 'кожаный щит', 'зелье здоровья', 'шлем', 'железная руда'];
    var rareLoot = ['кольцо силы', 'амулет маны', 'свиток огня'];
    var stash = ['арбалет', 'стрелы', 'карта', 'факел', 'отмычка'];

    var SOLD_VALUE = 120;
    var START_GOLD = 250;
    var CAPACITY = 20;

    var ITEMS = {
        'меч': {
            icon: '⚔️',
            rarity: 'common',
            desc: 'Старый, но верный клинок. Ещё ни разу не подвёл хозяина.'
        },
        'кожаный щит': {
            icon: '🛡️',
            rarity: 'common',
            desc: 'Лёгкий щит из дублёной кожи. Держит удар, но не магию.'
        },
        'зелье здоровья': {
            icon: '🧪',
            rarity: 'uncommon',
            desc: 'Алое зелье с запахом трав. Возвращает 25 единиц здоровья.'
        },
        'шлем': {
            icon: '🪖',
            rarity: 'common',
            desc: 'Побитый шлем наёмника. Пахнет дорогой и пылью.'
        },
        'железная руда': {
            icon: '🪨',
            rarity: 'common',
            desc: 'Тяжёлый кусок руды. Кузнец даст за него пару монет.'
        },
        'кольцо силы': {
            icon: '💍',
            rarity: 'rare',
            desc: 'Редкое кольцо с руной силы. Прибавляет +3 к удару.'
        },
        'амулет маны': {
            icon: '🔮',
            rarity: 'rare',
            desc: 'Мерцает голубым. Восстанавливает ману в бою.'
        },
        'свиток огня': {
            icon: '📜',
            rarity: 'epic',
            desc: 'Свиток с руной огня. Одноразовый, но очень эффектный.'
        },
        'арбалет': {
            icon: '🏹',
            rarity: 'uncommon',
            desc: 'Тяжёлый арбалет из тайника. Бьёт точно и далеко.'
        },
        'стрелы': {
            icon: '🎯',
            rarity: 'common',
            desc: 'Связка стрел с гусиным оперением. Хорошо летят по ветру.'
        },
        'карта': {
            icon: '🗺️',
            rarity: 'rare',
            desc: 'Обрывок карты с отметкой сокровища на краю леса.'
        },
        'факел': {
            icon: '🔥',
            rarity: 'common',
            desc: 'Факел, пропитанный смолой. Освещает путь в подземелье.'
        },
        'отмычка': {
            icon: '🗝️',
            rarity: 'uncommon',
            desc: 'Гнутая отмычка. Открывает то, что не должно открываться.'
        }
    };

    var STEP_META = {
        1: {
            title: 'inventory · исходный массив',
            method: 'literal',
            caption: 'Исходный инвентарь · шаг 1',
            hint: 'Наведите на предмет, чтобы рассмотреть'
        },
        2: {
            title: 'rareLoot · редкая добыча',
            method: 'literal',
            caption: 'Редкая добыча · шаг 2',
            hint: 'Редкие вещи светятся голубым'
        },
        3: {
            title: 'inventory + rareLoot · все вещи',
            method: 'concat',
            caption: 'Объединённый массив · шаг 3',
            hint: '8 предметов в одном рюкзаке'
        },
        4: {
            title: 'inventory · после тайника',
            method: 'splice',
            caption: 'После тайника · шаг 4',
            hint: 'Тайник найден: +5 предметов · всего 10'
        },
        5: {
            title: 'inventory · после продажи',
            method: 'splice',
            caption: 'После продажи · шаг 5',
            hint: 'Из 10 предметов проданы 3 · осталось 7'
        },
        6: {
            title: 'inventory · по алфавиту',
            method: 'sort()',
            caption: 'Сортировка А → Я · шаг 6',
            hint: 'Текущий рюкзак после продажи · 7 предметов'
        },
        7: {
            title: 'inventory · обратный алфавит',
            method: 'reverse()',
            caption: 'Сортировка Я → А · шаг 7',
            hint: 'Текущий рюкзак после продажи · 7 предметов'
        },
        8: {
            title: 'inventory · по длине названия',
            method: 'length',
            caption: 'Компактная раскладка · шаг 8',
            hint: 'Текущий рюкзак после продажи · 7 предметов'
        }
    };

    var state = {
        done: {},
        logRows: {},
        gold: START_GOLD,
        runningAll: false,
        current: []
    };

    var backpack;
    var rareGrid;
    var packCount;
    var packCaption;
    var packHint;
    var doneCount;
    var logCount;
    var progressBar;
    var progressBox;
    var log;
    var logEmpty;
    var goldChip;
    var goldValue;
    var statItems;
    var statDone;
    var runAllBtn;
    var resetBtn;
    var stepButtons;

    /* ---------- Утилиты ---------- */
    function pad2(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function wait(ms) {
        return new Promise(function (resolve) {
            window.setTimeout(resolve, ms);
        });
    }

    function formatArray(arr) {
        var text = '[';
        for (var i = 0; i < arr.length; i += 1) {
            if (i > 0) text += ', ';
            text += "'" + arr[i] + "'";
        }
        return text + ']';
    }

    function formatNames(arr) {
        var text = '';
        for (var i = 0; i < arr.length; i += 1) {
            if (i > 0) text += ', ';
            text += arr[i];
        }
        return text;
    }

    function countDone() {
        var total = 0;
        for (var key in state.done) {
            if (state.done[key]) total += 1;
        }
        return total;
    }

    /* ---------- Предметы ---------- */
    function itemMeta(name) {
        return ITEMS[name] || { icon: '❔', rarity: 'common', desc: 'Загадочный предмет.' };
    }

    function createItem(name, extraClass) {
        var meta = itemMeta(name);

        var card = document.createElement('div');
        card.className = 'item' + (extraClass ? ' ' + extraClass : '');
        card.dataset.name = name;
        card.dataset.rarity = meta.rarity;

        var icon = document.createElement('span');
        icon.className = 'item__icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = meta.icon;

        var label = document.createElement('span');
        label.className = 'item__name';
        label.textContent = name.charAt(0).toUpperCase() + name.slice(1);

        var tip = document.createElement('span');
        tip.className = 'item__tip';
        tip.textContent = meta.desc;

        card.appendChild(icon);
        card.appendChild(label);
        card.appendChild(tip);
        return card;
    }

    function renderRareGrid() {
        rareGrid.innerHTML = '';
        for (var i = 0; i < rareLoot.length; i += 1) {
            var card = createItem(rareLoot[i], 'is-enter');
            card.style.animationDelay = (i * 70 + 120) + 'ms';
            rareGrid.appendChild(card);
        }
    }

    function renderBackpack(names, options) {
        var opts = options || {};
        var previous = {};
        var previousNames = [];
        var cards = backpack.querySelectorAll('.item');
        var i;

        for (i = 0; i < cards.length; i += 1) {
            previous[cards[i].dataset.name] = cards[i].getBoundingClientRect();
            previousNames.push(cards[i].dataset.name);
        }

        backpack.innerHTML = '';

        for (i = 0; i < names.length; i += 1) {
            var isNew = previousNames.length > 0 && previousNames.indexOf(names[i]) === -1;
            var card = createItem(names[i], isNew ? 'is-new' : '');
            if (previousNames.length === 0 && !opts.noEnter) {
                card.classList.add('is-enter');
                card.style.animationDelay = (i * 45) + 'ms';
            }
            backpack.appendChild(card);
        }

        if (previousNames.length > 0 && !GameFX.reducedMotion) {
            playFlip(previous);
        }

        packCount.textContent = names.length + ' / ' + CAPACITY;
        statItems.textContent = String(names.length);
        state.current = names;
    }

    function playFlip(previous) {
        var cards = backpack.querySelectorAll('.item');
        for (var i = 0; i < cards.length; i += 1) {
            var card = cards[i];
            var oldRect = previous[card.dataset.name];
            if (!oldRect || !card.animate) continue;

            var newRect = card.getBoundingClientRect();
            var dx = oldRect.left - newRect.left;
            var dy = oldRect.top - newRect.top;
            if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;

            card.animate(
                [
                    { transform: 'translate(' + dx + 'px, ' + dy + 'px)' },
                    { transform: 'translate(0, 0)' }
                ],
                { duration: 460, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
            );
        }
    }

    function animateSale(names) {
        if (GameFX.reducedMotion) return;

        var goldRect = goldChip.getBoundingClientRect();
        var cards = backpack.querySelectorAll('.item');
        var delayIndex = 0;

        for (var i = 0; i < cards.length; i += 1) {
            var card = cards[i];
            if (names.indexOf(card.dataset.name) === -1) continue;

            var rect = card.getBoundingClientRect();
            var clone = card.cloneNode(true);
            clone.classList.add('item--clone');
            clone.classList.remove('is-new', 'is-enter');
            clone.style.left = rect.left + 'px';
            clone.style.top = rect.top + 'px';
            clone.style.width = rect.width + 'px';
            clone.style.height = rect.height + 'px';
            document.body.appendChild(clone);

            var dx = goldRect.left + goldRect.width / 2 - (rect.left + rect.width / 2);
            var dy = goldRect.top + goldRect.height / 2 - (rect.top + rect.height / 2);
            var start = delayIndex * 70;

            if (clone.animate) {
                var animation = clone.animate(
                    [
                        { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
                        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.16) rotate(18deg)', opacity: 0 }
                    ],
                    {
                        duration: 740,
                        delay: start,
                        easing: 'cubic-bezier(0.45, 0, 0.7, 1)',
                        fill: 'forwards'
                    }
                );
                animation.onfinish = (function (node) {
                    return function () {
                        if (node.parentNode) node.parentNode.removeChild(node);
                    };
                }(clone));
            } else {
                window.setTimeout(function (node) {
                    return function () {
                        if (node.parentNode) node.parentNode.removeChild(node);
                    };
                }(clone), 800 + start);
            }

            delayIndex += 1;
        }
    }

    /* ---------- Шаги ---------- */
    function getInventoryAfterStash() {
        var items = inventory.slice();
        var potionIndex = items.indexOf('зелье здоровья');
        if (potionIndex === -1) potionIndex = 0;
        items.splice(potionIndex + 1, 0, 'арбалет', 'стрелы', 'карта', 'факел', 'отмычка');
        return items;
    }

    function getInventoryAfterSale() {
        var items = getInventoryAfterStash();
        items.splice(-3, 3);
        return items;
    }

    function buildStep(number) {
        var items;
        var removed = [];

        switch (number) {
            case 1:
                items = inventory.slice();
                break;
            case 2:
                items = rareLoot.slice();
                break;
            case 3:
                items = inventory.concat(rareLoot);
                break;
            case 4:
                items = getInventoryAfterStash();
                break;
            case 5:
                var fullInventory = getInventoryAfterStash();
                items = fullInventory.slice();
                removed = items.splice(-3, 3);
                break;
            case 6:
                items = getInventoryAfterSale().sort();
                break;
            case 7:
                items = getInventoryAfterSale().sort().reverse();
                break;
            case 8:
                items = getInventoryAfterSale().sort(function (a, b) {
                    return a.length - b.length;
                });
                break;
            default:
                items = inventory.slice();
        }

        return {
            number: number,
            items: items,
            removed: removed,
            meta: STEP_META[number]
        };
    }

    function updateGold(animate) {
        goldValue.textContent = String(state.gold);
        if (animate) {
            goldChip.classList.remove('is-bump');
            void goldChip.offsetWidth;
            goldChip.classList.add('is-bump');
        }
    }

    function updateProgress() {
        var done = countDone();
        var percent = (done / 8) * 100;

        progressBar.style.width = percent + '%';
        progressBox.setAttribute('aria-valuenow', String(done));
        doneCount.textContent = done + ' / 8';
        logCount.textContent = done + ' / 8';
        statDone.textContent = done + ' / 8';
    }

    function writeLog(number, data, wasDone) {
        var row = state.logRows[number];

        if (!row) {
            row = document.createElement('div');
            row.className = 'log__row' + (number === 2 ? ' log__row--rare' : '');
            row.innerHTML = '<span class="log__num"></span>' +
                '<div class="log__body"><p class="log__title"></p><code class="log__code"></code>' +
                '<span class="log__note"></span></div>' +
                '<span class="log__tag"></span>';
            log.appendChild(row);
            state.logRows[number] = row;
        }

        var note = '';
        if (number === 4) {
            note = 'После «зелье здоровья» добавлены: арбалет, стрелы, карта, факел, отмычка. Всего 10 предметов.';
        } else if (number === 5) {
            note = 'После тайника было 10 предметов. Проданы последние 3: ' + formatNames(data.removed) +
                ' · осталось ' + data.items.length + '.' +
                (wasDone ? ' Золото уже получено.' : ' Получено +' + SOLD_VALUE + ' золота.');
        } else if (number >= 6 && number <= 8) {
            note = 'Сортируется текущий рюкзак после продажи — ' + data.items.length + ' предметов.';
        }

        row.querySelector('.log__num').textContent = pad2(number);
        row.querySelector('.log__title').textContent = data.meta.title;
        row.querySelector('.log__code').textContent = formatArray(data.items);
        row.querySelector('.log__note').textContent = note;
        row.querySelector('.log__tag').textContent = data.meta.method;

        if (logEmpty) logEmpty.hidden = true;
        log.scrollTop = log.scrollHeight;
    }

    function executeStep(number, silent) {
        var data = buildStep(number);
        var wasDone = Boolean(state.done[number]);

        packCaption.textContent = data.meta.caption;
        packHint.textContent = data.meta.hint;

        if (number === 5) {
            animateSale(data.removed);
            if (!wasDone) {
                state.gold += SOLD_VALUE;
                window.setTimeout(function () {
                    updateGold(true);
                }, 520);
            }
        }

        renderBackpack(data.items);

        if (number === 4) {
            packHint.textContent = 'Тайник найден: ' + formatNames(stash);
            if (!silent) {
                GameFX.toast('Тайник за зельем! В рюкзаке +5 предметов.', 'magic', '🗝️');
                GameFX.play('magic');
            }
        }

        if (number === 5 && !wasDone) {
            GameFX.toast('Продано: ' + formatNames(data.removed) + ' · +' + SOLD_VALUE + ' золота', 'success', '🪙');
            GameFX.play('coin');
        }

        writeLog(number, data, wasDone);

        state.done[number] = true;

        var button = stepButtons[number];
        if (button) {
            button.classList.add('is-done');
            button.classList.remove('is-pulse');
            void button.offsetWidth;
            button.classList.add('is-pulse');
            window.setTimeout(function () {
                button.classList.remove('is-pulse');
            }, 700);
        }

        updateProgress();
    }

    /* ---------- Массовый прогон ---------- */
    function setBusy(busy) {
        runAllBtn.disabled = busy;
        resetBtn.disabled = busy;
        for (var i = 1; i <= 8; i += 1) {
            stepButtons[i].disabled = busy;
        }
        document.body.classList.toggle('is-busy', busy);
    }

    async function runAllSteps() {
        if (state.runningAll) return;

        state.runningAll = true;
        resetState(true);
        setBusy(true);

        GameFX.toast('Похождение началось: 8 операций подряд.', 'magic', '📜');

        for (var number = 1; number <= 8; number += 1) {
            await wait(640);
            executeStep(number, true);
        }

        await wait(400);
        state.runningAll = false;
        setBusy(false);
        GameFX.toast('Все 8 операций выполнены. Хроника заполнена!', 'success', '🏆');
        GameFX.play('success');
    }

    /* ---------- Сброс ---------- */
    function resetState(silent) {
        state.done = {};
        state.logRows = {};
        state.gold = START_GOLD;
        state.current = inventory.slice();

        log.innerHTML = '';
        if (logEmpty) {
            logEmpty.hidden = false;
            log.appendChild(logEmpty);
        }

        for (var i = 1; i <= 8; i += 1) {
            stepButtons[i].classList.remove('is-done', 'is-pulse');
            stepButtons[i].disabled = false;
        }

        packCaption.textContent = STEP_META[1].caption;
        packHint.textContent = STEP_META[1].hint;

        renderBackpack(state.current);
        updateGold(false);
        updateProgress();

        if (!silent) {
            GameFX.toast('Хроника очищена. Герой снова у входа в подземелье.', 'info', '✦');
        }
    }

    /* ---------- Инициализация ---------- */
    function init() {
        backpack = document.getElementById('backpack');
        rareGrid = document.getElementById('rareGrid');
        packCount = document.getElementById('packCount');
        packCaption = document.getElementById('packCaption');
        packHint = document.getElementById('packHint');
        doneCount = document.getElementById('doneCount');
        logCount = document.getElementById('logCount');
        progressBar = document.getElementById('progressBar');
        progressBox = document.getElementById('progress');
        log = document.getElementById('log');
        logEmpty = document.getElementById('logEmpty');
        goldChip = document.getElementById('goldChip');
        goldValue = document.getElementById('goldValue');
        statItems = document.getElementById('statItems');
        statDone = document.getElementById('statDone');
        runAllBtn = document.getElementById('runAll');
        resetBtn = document.getElementById('resetBtn');

        stepButtons = {};
        var buttons = document.querySelectorAll('.step');
        for (var i = 0; i < buttons.length; i += 1) {
            var button = buttons[i];
            var number = Number(button.dataset.step);
            stepButtons[number] = button;
            button.addEventListener('click', (function (n) {
                return function () {
                    if (state.runningAll) return;
                    executeStep(n, false);
                };
            }(number)));
        }

        runAllBtn.addEventListener('click', runAllSteps);
        resetBtn.addEventListener('click', function () {
            if (state.runningAll) return;
            resetState(false);
        });

        renderRareGrid();
        resetState(true);
    }

    init();
}());
