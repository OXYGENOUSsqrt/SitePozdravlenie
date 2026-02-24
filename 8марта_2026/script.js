document.addEventListener('DOMContentLoaded', () => {
    // ========== ЭКРАН 1 -> ЭКРАН 2 ==========
    const continueBtn = document.getElementById('continueBtn');
    const screen1 = document.getElementById('screen1');
    const screen2 = document.getElementById('screen2');
    
    continueBtn.addEventListener('click', () => {
        screen1.classList.remove('active');
        screen2.classList.add('active');
        initPuzzle();
    });

    // ========== ПАЗЛ (6 частей) ==========
    function initPuzzle() {
        const container = document.getElementById('puzzleContainer');
        container.innerHTML = '';
        
        // Контейнер пазла теперь flex для размещения рядом
        container.style.display = 'flex';
        container.style.flexDirection = 'row';
        container.style.flexWrap = 'wrap';
        container.style.justifyContent = 'center';
        container.style.alignItems = 'center';
        container.style.gap = '20px';
        container.style.background = 'none';
        container.style.boxShadow = 'none';
        container.style.padding = '10px';
        container.style.width = '100%';
        container.style.maxWidth = '900px';
        container.style.margin = '0 auto';
        
        // Создаём игровое поле (слева) - 3x2 ячейки
        const board = document.createElement('div');
        board.className = 'puzzle-board';
        board.style.display = 'grid';
        board.style.gridTemplateColumns = 'repeat(3, 1fr)';
        board.style.gridTemplateRows = 'repeat(2, 1fr)';
        board.style.gap = '8px';
        board.style.width = 'min(45vw, 45vh, 300px)';
        board.style.aspectRatio = '3/2';
        board.style.backgroundColor = 'rgba(255, 240, 245, 0.6)';
        board.style.backdropFilter = 'blur(2px)';
        board.style.borderRadius = '20px';
        board.style.padding = '15px';
        board.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.8)';
        
        // Создаём 6 пустых ячеек на поле
        for (let i = 0; i < 6; i++) {
            const row = Math.floor(i / 3);
            const col = i % 3;
            
            const cell = document.createElement('div');
            cell.className = 'puzzle-cell';
            cell.dataset.cellIndex = i;
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.style.width = '100%';
            cell.style.height = '100%';
            cell.style.borderRadius = '12px';
            cell.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
            cell.style.border = '2px dashed rgba(225, 113, 151, 0.3)';
            cell.style.display = 'flex';
            cell.style.justifyContent = 'center';
            cell.style.alignItems = 'center';
            cell.style.position = 'relative';
            board.appendChild(cell);
        }
        
        // Создаём область с частями (справа)
        const piecesArea = document.createElement('div');
        piecesArea.className = 'pieces-area';
        piecesArea.style.display = 'grid';
        piecesArea.style.gridTemplateColumns = 'repeat(3, 1fr)';
        piecesArea.style.gridTemplateRows = 'repeat(2, 1fr)';
        piecesArea.style.gap = '8px';
        piecesArea.style.width = 'min(45vw, 45vh, 300px)';
        piecesArea.style.aspectRatio = '3/2';
        piecesArea.style.backgroundColor = 'rgba(255, 240, 245, 0.4)';
        piecesArea.style.backdropFilter = 'blur(2px)';
        piecesArea.style.borderRadius = '20px';
        piecesArea.style.padding = '15px';
        piecesArea.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.8)';
        
        container.appendChild(board);
        container.appendChild(piecesArea);
        
        // Фото для пазла (замени на своё)
        const imageUrl = 'puzzle-photo.jpg';
        
        // Создаём 6 частей с правильными координатами фона
        const pieces = [];
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < 3; col++) {
                pieces.push({
                    id: `piece-${row}-${col}`,
                    row: row,
                    col: col,
                    bgX: col * 33.333, // 100% / 3 = 33.333%
                    bgY: row * 50        // 100% / 2 = 50%
                });
            }
        }
        
        // Перемешиваем части
        shuffleArray(pieces);
        
        // Создаём DOM-элементы для каждой части
        pieces.forEach(piece => {
            const pieceDiv = document.createElement('div');
            pieceDiv.className = 'puzzle-piece';
            pieceDiv.style.backgroundImage = `url(${imageUrl})`;
            pieceDiv.style.backgroundSize = '300% 200%'; // 3 колонки, 2 строки
            pieceDiv.style.backgroundPosition = `${piece.bgX}% ${piece.bgY}%`;
            pieceDiv.style.backgroundRepeat = 'no-repeat';
            pieceDiv.style.width = '100%';
            pieceDiv.style.height = '100%';
            pieceDiv.style.borderRadius = '12px';
            pieceDiv.style.boxShadow = '0 4px 10px rgba(0,0,0,0.2)';
            pieceDiv.style.border = '2px solid white';
            pieceDiv.style.cursor = 'grab';
            pieceDiv.style.transition = 'transform 0.2s, box-shadow 0.2s';
            
            // Даные для идентификации
            pieceDiv.dataset.correctRow = piece.row;
            pieceDiv.dataset.correctCol = piece.col;
            pieceDiv.dataset.pieceId = piece.id;
            
            // Добавляем обработчики перетаскивания
            makeDraggable(pieceDiv, board, piecesArea);
            
            piecesArea.appendChild(pieceDiv);
        });
    }
    
    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
    
    function makeDraggable(piece, board, piecesArea) {
        let isDragging = false;
        let startX, startY;
        let initialLeft, initialTop;
        let initialParent;
        let clone = null;
        
        const onDragStart = (e) => {
            e.preventDefault();
            
            // Не даём тащить, если игра закончена
            if (document.getElementById('puzzleComplete') && 
                !document.getElementById('puzzleComplete').classList.contains('hidden')) {
                return;
            }
            
            const touch = e.touches ? e.touches[0] : e;
            
            // Запоминаем начальные координаты
            const rect = piece.getBoundingClientRect();
            startX = touch.clientX;
            startY = touch.clientY;
            initialLeft = rect.left;
            initialTop = rect.top;
            initialParent = piece.parentNode;
            
            // Создаём клон для перетаскивания
            clone = piece.cloneNode(true);
            clone.style.position = 'fixed';
            clone.style.left = initialLeft + 'px';
            clone.style.top = initialTop + 'px';
            clone.style.width = rect.width + 'px';
            clone.style.height = rect.height + 'px';
            clone.style.zIndex = '10000';
            clone.style.opacity = '0.9';
            clone.style.transform = 'scale(1.02)';
            clone.style.cursor = 'grabbing';
            clone.style.pointerEvents = 'none';
            clone.style.transition = 'none';
            clone.id = 'dragging-clone';
            
            // Прячем оригинал
            piece.style.opacity = '0.3';
            piece.style.pointerEvents = 'none';
            
            document.body.appendChild(clone);
            isDragging = true;
        };
        
        const onDragMove = (e) => {
            if (!isDragging || !clone) return;
            e.preventDefault();
            
            const touch = e.touches ? e.touches[0] : e;
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            
            clone.style.left = (initialLeft + dx) + 'px';
            clone.style.top = (initialTop + dy) + 'px';
        };
        
        const onDragEnd = (e) => {
            if (!isDragging || !clone) return;
            e.preventDefault();
            
            const touch = e.changedTouches ? e.changedTouches[0] : e;
            
            // Получаем элемент под клоном
            const elemUnderDrag = document.elementFromPoint(touch.clientX, touch.clientY);
            
            // Удаляем клон
            if (clone && clone.parentNode) {
                clone.parentNode.removeChild(clone);
            }
            clone = null;
            
            // Возвращаем оригинал
            piece.style.opacity = '1';
            piece.style.pointerEvents = 'auto';
            
            // Ищем, куда бросили
            let targetCell = null;
            let targetPiecesArea = false;
            
            // Проверяем, не бросили ли на ячейку поля
            if (elemUnderDrag) {
                targetCell = elemUnderDrag.closest('.puzzle-cell');
                if (!targetCell) {
                    // Может быть, бросили на область с частями
                    targetPiecesArea = elemUnderDrag.closest('.pieces-area') !== null;
                }
            }
            
            // Определяем родителя
            const pieceParent = piece.parentNode;
            
            if (targetCell) {
                // Бросили на ячейку поля
                const cell = targetCell;
                
                // Проверяем, есть ли уже кусок в этой ячейке
                const existingPiece = cell.querySelector('.puzzle-piece');
                
                if (existingPiece) {
                    // Меняемся местами: existingPiece отправляем туда, откуда пришёл piece
                    if (pieceParent.classList.contains('pieces-area')) {
                        // piece был из области частей, existingPiece идёт в piecesArea
                        piecesArea.appendChild(existingPiece);
                    } else {
                        // piece был из другой ячейки, existingPiece идёт на место piece
                        pieceParent.appendChild(existingPiece);
                    }
                    // Очищаем класс placed у existingPiece
                    existingPiece.classList.remove('placed');
                }
                
                // Помещаем piece в ячейку
                cell.appendChild(piece);
                
                // Проверяем, правильное ли место
                const correctRow = parseInt(piece.dataset.correctRow);
                const correctCol = parseInt(piece.dataset.correctCol);
                const cellRow = parseInt(cell.dataset.row);
                const cellCol = parseInt(cell.dataset.col);
                
                if (correctRow === cellRow && correctCol === cellCol) {
                    piece.classList.add('placed');
                } else {
                    piece.classList.remove('placed');
                }
            }
            else if (targetPiecesArea) {
                // Бросили в область частей
                if (pieceParent !== piecesArea) {
                    piecesArea.appendChild(piece);
                    piece.classList.remove('placed');
                }
            }
            else {
                // Бросили мимо - возвращаем на место
                // Ничего не делаем, элемент остаётся там же
            }
            
            isDragging = false;
            
            // Проверяем, собрали ли пазл
            checkPuzzleComplete(board, piecesArea);
        };
        
        // Добавляем обработчики
        piece.addEventListener('mousedown', onDragStart);
        piece.addEventListener('touchstart', onDragStart);
        
        // Глобальные обработчики для движения и отпускания
        document.addEventListener('mousemove', onDragMove);
        document.addEventListener('touchmove', onDragMove, { passive: false });
        document.addEventListener('mouseup', onDragEnd);
        document.addEventListener('touchend', onDragEnd);
    }
    
    function checkPuzzleComplete(board, piecesArea) {
        if (!board) return;
        
        const cells = board.children;
        let allCorrect = true;
        
        // Проверяем каждую ячейку
        for (let i = 0; i < cells.length; i++) {
            const cell = cells[i];
            const piece = cell.querySelector('.puzzle-piece');
            
            if (!piece) {
                allCorrect = false;
                break;
            }
            
            const correctRow = parseInt(piece.dataset.correctRow);
            const correctCol = parseInt(piece.dataset.correctCol);
            const cellRow = parseInt(cell.dataset.row);
            const cellCol = parseInt(cell.dataset.col);
            
            if (correctRow !== cellRow || correctCol !== cellCol) {
                allCorrect = false;
                break;
            }
        }
        
        // Также проверяем, что в piecesArea нет частей
        if (allCorrect) {
            const piecesInArea = piecesArea.querySelectorAll('.puzzle-piece');
            if (piecesInArea.length > 0) {
                allCorrect = false;
            }
        }
        
        if (allCorrect) {
            const completeEl = document.getElementById('puzzleComplete');
            if (completeEl) {
                completeEl.classList.remove('hidden');
                
                // Через 1.5 сек переходим на карусель
                setTimeout(() => {
                    document.getElementById('screen2').classList.remove('active');
                    document.getElementById('screen3').classList.add('active');
                    initCarousel();
                }, 1500);
            }
        }
    }
    
    // ========== НОВАЯ КРУТАЯ КАРУСЕЛЬ ==========
    function initCarousel() {
        const stage = document.getElementById('carouselStage');
        const dotsContainer = document.getElementById('carouselDots');
        
        // ===== ТВОИ ФОТОГРАФИИ (замени на свои) =====
        const images = [
            'photo1.jpg', 'photo2.jpg', 'photo3.jpg', 'photo4.jpg',
            'photo5.jpg', 'photo6.jpg', 'photo7.jpg', 'photo8.jpg',
            'photo9.jpg', 'photo10.jpg', 'photo11.jpg', 'photo12.jpg',
            'photo13.jpg', 'photo14.jpg', 'photo15.jpg', 'photo16.jpg'
        ];
        
        // ===== ТЕКСТЫ ДЛЯ СЕРДЕЧЕК (под каждое фото) =====
        window.heartMessages = [
            'посиделки на лавочке)✨',      // для photo1
            'этот день был волшебным 🌸',   // для photo2
            'обожаю тебя ❤️',               // для photo3
            'мы с тобой — одно целое🤫',   // для photo4
            'твоя улыбка — мой свет 💫',    // для photo5
            'самая лучшая 🌹',      // для photo6
            'вайб фото мамы и папы в молодости', // для photo7
            'училась водить 🔥',            // для photo8
            'я счастлив с тобой 🥰',        // для photo9
            'прогулки на свежем воздухе 💕',             // для photo10
            'ты — моё вдохновение 🌟',      // для photo11
            '🤞❤️',              // для photo12
            'автодром без машины',              // для photo13
            'первый раз в морской корове',              // для photo14
            'пока там плюшки варятся, готовится востанье',              // для photo15
            'мимими'              // для photo16
        ];
        
        stage.innerHTML = '';
        dotsContainer.innerHTML = '';
        
        let currentIndex = 0;
        const itemCount = images.length;
        
        // Создаём элементы карусели
        images.forEach((src, idx) => {
            const item = document.createElement('div');
            item.className = 'carousel-item';
            item.dataset.index = idx;
            
            const img = document.createElement('img');
            img.src = src;
            img.alt = 'воспоминание';
            img.draggable = false;
            
            item.appendChild(img);
            
            // КЛИК НА ФОТО — показываем сообщение в сердечке
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                showHeartMessage(idx);
            });
            
            stage.appendChild(item);
        });
        
        // Точки-навигация
        for (let i = 0; i < itemCount; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.dataset.index = i;
            
            dot.addEventListener('click', () => {
                currentIndex = i;
                updateCarousel();
            });
            
            dotsContainer.appendChild(dot);
        }
        
        // Функция обновления позиций
        function updateCarousel() {
            const items = document.querySelectorAll('.carousel-item');
            const dots = document.querySelectorAll('.dot');
            
            // Угол между фото
            const angleStep = 960 / itemCount;
            const radius = 530; // радиус окружности
            
            items.forEach((item, idx) => {
                // Рассчитываем угол для этого фото
                let angle = angleStep * (idx - currentIndex);
                
                // Применяем трансформацию
                item.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
                
                // Затемняем неактивные
                if (idx === currentIndex) {
                    item.style.filter = 'brightness(1)';
                    item.style.opacity = '1';
                    item.style.zIndex = '10';
                } else {
                    item.style.filter = 'brightness(0.5) blur(1px)';
                    item.style.opacity = '0.8';
                    item.style.zIndex = '1';
                }
            });
            
            // Обновляем точки
            dots.forEach((dot, idx) => {
                if (idx === currentIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
        
        // ========== УПРАВЛЕНИЕ ==========
        
        // 1. Клавиши влево/вправо
        window.addEventListener('keydown', (e) => {
            if (!screen3.classList.contains('active')) return;
            
            if (e.key === 'ArrowLeft') {
                currentIndex = (currentIndex - 1 + itemCount) % itemCount;
                updateCarousel();
                e.preventDefault();
            } else if (e.key === 'ArrowRight') {
                currentIndex = (currentIndex + 1) % itemCount;
                updateCarousel();
                e.preventDefault();
            }
        });
        
        // 2. Колесо мыши
        stage.addEventListener('wheel', (e) => {
            if (!screen3.classList.contains('active')) return;
            
            if (e.deltaY > 0) {
                currentIndex = (currentIndex + 1) % itemCount;
            } else {
                currentIndex = (currentIndex - 1 + itemCount) % itemCount;
            }
            updateCarousel();
            e.preventDefault();
        }, { passive: false });
        
        // 3. Свайп пальцем (drag)
        let touchStartX = 0;
        let touchEndX = 0;
        
        stage.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        
        stage.addEventListener('touchmove', (e) => {
            e.preventDefault(); // блокируем скролл страницы
        }, { passive: false });
        
        stage.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].clientX;
            const diff = touchEndX - touchStartX;
            
            if (Math.abs(diff) > 50) { // свайп больше 50px
                if (diff > 0) {
                    currentIndex = (currentIndex - 1 + itemCount) % itemCount;
                } else {
                    currentIndex = (currentIndex + 1) % itemCount;
                }
                updateCarousel();
            }
        });
        
        // 4. Drag мышью (для ПК)
        let isMouseDown = false;
        let mouseStartX = 0;
        
        stage.addEventListener('mousedown', (e) => {
            isMouseDown = true;
            mouseStartX = e.clientX;
            stage.style.cursor = 'grabbing';
        });
        
        stage.addEventListener('mousemove', (e) => {
            if (!isMouseDown) return;
            e.preventDefault();
        });
        
        stage.addEventListener('mouseup', (e) => {
            if (!isMouseDown) return;
            isMouseDown = false;
            stage.style.cursor = 'default';
            
            const diff = e.clientX - mouseStartX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    currentIndex = (currentIndex - 1 + itemCount) % itemCount;
                } else {
                    currentIndex = (currentIndex + 1) % itemCount;
                }
                updateCarousel();
            }
        });
        
        stage.addEventListener('mouseleave', () => {
            isMouseDown = false;
            stage.style.cursor = 'default';
        });
        
        // Запускаем
        updateCarousel();
        
        
        // Очищаем интервал при скрытии (не обязательно)
        screen3.addEventListener('click', () => {}, { once: true });
    }
    
    function showHeartMessage(index) {
        const msgBox = document.getElementById('heartMessage');
        const msgText = document.getElementById('messageText');
        
        // Берём текст из массива (если вдруг индекс больше длины)
        msgText.textContent = window.heartMessages[index % window.heartMessages.length];
        msgBox.classList.remove('hidden');
        
        // Через 2.5 секунды прячем
        setTimeout(() => {
            msgBox.classList.add('hidden');
        }, 2500);
    }
});