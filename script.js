
        let isFlipped = false;
        let draggedElement = null;
        let offset = { x: 0, y: 0 };
        let isPhotoLocked = false;
        let currentPhoto = null;



        // Photo upload functionality
        document.getElementById('photoUpload').addEventListener('click', function() {
            if (!isPhotoLocked) {
                document.getElementById('photoInput').click();
            }
        });

        document.getElementById('photoInput').addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    currentPhoto = e.target.result;
                    displayPhoto(currentPhoto);
                    showLockButton();
                };
                reader.readAsDataURL(file);
            }
        });

        function displayPhoto(photoSrc) {
            const photoUpload = document.getElementById('photoUpload');
            photoUpload.innerHTML = `<img src="${photoSrc}" alt="Teacher Photo" class="photo-preview">`;
        }

        function showLockButton() {
            document.getElementById('photoLock').style.display = 'flex';
        }

        // Lock/Unlock functionality
        document.getElementById('photoLock').addEventListener('click', function() {
            isPhotoLocked = !isPhotoLocked;
            const photoUpload = document.getElementById('photoUpload');
            const lockIcon = document.getElementById('lockIcon');
            
            if (isPhotoLocked) {
                photoUpload.classList.add('photo-locked');
                lockIcon.innerHTML = '<path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>';
                this.style.background = '#27ae60';
                this.title = 'Photo Locked - Click to unlock';
            } else {
                photoUpload.classList.remove('photo-locked');
                lockIcon.innerHTML = '<path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6h1.9c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"/>';
                this.style.background = '#e74c3c';
                this.title = 'Photo Unlocked - Click to lock';
            }
        });

        // Page flip functionality
        function flipPage() {
            const frontPage = document.getElementById('frontPage');
            const backPage = document.getElementById('backPage');
            
            isFlipped = !isFlipped;
            
            if (isFlipped) {
                frontPage.classList.add('flipped');
                backPage.classList.add('flipped');
            } else {
                frontPage.classList.remove('flipped');
                backPage.classList.remove('flipped');
            }
        }

        // Drag and drop functionality for sticky notes
        document.querySelectorAll('.sticky-note').forEach(note => {
            note.addEventListener('dragstart', handleDragStart);
            note.addEventListener('dragend', handleDragEnd);
            
            // Mouse events for better control
            note.addEventListener('mousedown', handleMouseDown);
        });

        function handleDragStart(e) {
            draggedElement = e.target;
            draggedElement.classList.add('dragging');
            
            const rect = draggedElement.getBoundingClientRect();
            offset.x = e.clientX - rect.left;
            offset.y = e.clientY - rect.top;
        }

        function handleDragEnd(e) {
            if (draggedElement) {
                draggedElement.classList.remove('dragging');
                draggedElement = null;
            }
        }

        function handleMouseDown(e) {
            const note = e.target.closest('.sticky-note');
            if (!note) return;
            
            note.classList.add('dragging');
            
            const rect = note.getBoundingClientRect();
            const parentRect = note.parentElement.getBoundingClientRect();
            
            offset.x = e.clientX - rect.left;
            offset.y = e.clientY - rect.top;
            
            function handleMouseMove(e) {
                const x = e.clientX - parentRect.left - offset.x;
                const y = e.clientY - parentRect.top - offset.y;
                
                // Keep within bounds
                const maxX = parentRect.width - note.offsetWidth;
                const maxY = parentRect.height - note.offsetHeight;
                
                note.style.left = Math.max(0, Math.min(x, maxX)) + 'px';
                note.style.top = Math.max(0, Math.min(y, maxY)) + 'px';
            }
            
            function handleMouseUp() {
                note.classList.remove('dragging');
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                
                // Save position
                saveNotePosition(note);
            }
            
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }

        // Save and load note positions
        function saveNotePosition(note) {
            const positions = JSON.parse(localStorage.getItem('stickyNotePositions') || '{}');
            const noteIndex = Array.from(document.querySelectorAll('.sticky-note')).indexOf(note);
            positions[noteIndex] = {
                left: note.style.left,
                top: note.style.top
            };
            localStorage.setItem('stickyNotePositions', JSON.stringify(positions));
        }

        function loadNotePositions() {
            const positions = JSON.parse(localStorage.getItem('stickyNotePositions') || '{}');
            document.querySelectorAll('.sticky-note').forEach((note, index) => {
                if (positions[index]) {
                    note.style.left = positions[index].left;
                    note.style.top = positions[index].top;
                }
            });
        }

        // Load positions and photo on page load
        window.addEventListener('load', function() {
            loadNotePositions();
            loadPhotoData();
        });

        // Save and load photo data
        function savePhotoData() {
            if (currentPhoto) {
                const photoData = {
                    photo: currentPhoto,
                    locked: isPhotoLocked
                };
                localStorage.setItem('scrapbookPhoto', JSON.stringify(photoData));
            }
        }

        function loadPhotoData() {
            const savedPhoto = localStorage.getItem('scrapbookPhoto');
            if (savedPhoto) {
                const photoData = JSON.parse(savedPhoto);
                if (photoData.photo) {
                    currentPhoto = photoData.photo;
                    displayPhoto(currentPhoto);
                    showLockButton();
                    if (photoData.locked) {
                        // Simulate lock click to restore locked state
                        document.getElementById('photoLock').click();
                    }
                }
            }
        }

        // Auto-save photo when changed
        document.getElementById('photoInput').addEventListener('change', function() {
            setTimeout(savePhotoData, 100);
        });

        // Save lock state when changed
        document.getElementById('photoLock').addEventListener('click', function() {
            setTimeout(savePhotoData, 100);
        });

        // Add some random floating elements
        function createFloatingElement() {
            const elements = ['✨', '🌟', '💫', '⭐', '🌸', '🦋'];
            const element = document.createElement('div');
            element.textContent = elements[Math.floor(Math.random() * elements.length)];
            element.style.position = 'fixed';
            element.style.left = Math.random() * window.innerWidth + 'px';
            element.style.top = '-50px';
            element.style.fontSize = '1.5rem';
            element.style.opacity = '0.7';
            element.style.pointerEvents = 'none';
            element.style.zIndex = '1';
            element.style.animation = 'float 8s linear forwards';
            
            document.body.appendChild(element);
            
            setTimeout(() => {
                element.remove();
            }, 8000);
        }

        // Create floating elements periodically
        setInterval(createFloatingElement, 3000);

        // Toggle message expansion
        function toggleMessage() {
            const messageContainer = document.getElementById('messageContainer');
            const readMoreBtn = document.getElementById('readMoreBtn');
            
            if (messageContainer.classList.contains('expanded')) {
                messageContainer.classList.remove('expanded');
                readMoreBtn.textContent = 'Read More ↓';
                readMoreBtn.style.display = 'block';
            } else {
                messageContainer.classList.add('expanded');
                readMoreBtn.textContent = 'Show Less ↑';
                readMoreBtn.style.display = 'block';
            }
        }
