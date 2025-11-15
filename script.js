 import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
        import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js";
        import { getFirestore, onSnapshot } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
        import { collection, addDoc, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

        const firebaseConfig = {
            apiKey: "AIzaSyChcPXUPwvlzuac1ZILn3qCem6SfD6eMO4",
            authDomain: "real-time-data-base-1a8fb.firebaseapp.com",
            databaseURL: "https://real-time-data-base-1a8fb-default-rtdb.firebaseio.com",
            projectId: "real-time-data-base-1a8fb",
            storageBucket: "real-time-data-base-1a8fb.firebasestorage.app",
            messagingSenderId: "632165690035",
            appId: "1:632165690035:web:044ce1e69a095e1460dec6",
            measurementId: "G-JQGPNK3L5F"
        };

        // Initialize Firebase
        const app = initializeApp(firebaseConfig);
        const analytics = getAnalytics(app);
        const db = getFirestore(app);

        const noteTitle = document.getElementById('note-title');
        const noteContent = document.getElementById('note-content');
        const addBtn = document.getElementById('add-note');
        const notesList = document.getElementById('notes-list');

        const notesRef = collection(db, 'notes');

        // Color palette for note cards
        const noteColors = [
            { bg: '#fff9c4', border: '#f9a825' }, // Yellow
            { bg: '#c8e6c9', border: '#4caf50' }, // Green
            { bg: '#bbdefb', border: '#2196f3' }, // Blue
            { bg: '#e1bee7', border: '#9c27b0' }, // Purple
            { bg: '#ffcdd2', border: '#f44336' }, // Red
            { bg: '#f0f4c3', border: '#cddc39' }  // Lime
        ];

        // Get random color for note card
        function getRandomColor() {
            return noteColors[Math.floor(Math.random() * noteColors.length)];
        }

        // Add new note
        addBtn.addEventListener('click', () => {
            const title = noteTitle.value.trim();
            const content = noteContent.value.trim();

            if (!title || !content) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Empty fields',
                    text: 'Please fill both title and content!',
                    confirmButtonColor: '#8b4513'
                });
                return;
            }

            addDoc(notesRef, { 
                title, 
                content, 
                timestamp: new Date().toISOString() 
            })
            .then(() => {
                Swal.fire({ 
                    icon: 'success', 
                    title: 'Note Added', 
                    showConfirmButton: false, 
                    timer: 1200 
                });
                noteTitle.value = ''; 
                noteContent.value = '';
            })
            .catch(err => {
                Swal.fire({ 
                    icon: 'error', 
                    title: 'Error', 
                    text: err.message,
                    confirmButtonColor: '#8b4513'
                });
            });
        });

        // Format date for display
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        // Realtime listener
        onSnapshot(notesRef, snapshot => {
            if (snapshot.empty) {
                notesList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-sticky-note"></i>
                        <h3>No notes yet</h3>
                        <p>Create your first note to get started!</p>
                    </div>
                `;
                return;
            }

            notesList.innerHTML = '';
            const notesArray = [];
            
            snapshot.forEach(docSnap => {
                const note = docSnap.data();
                const id = docSnap.id;
                notesArray.push({ id, ...note });
            });

            // Sort notes by timestamp (newest first)
            notesArray.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

            notesArray.forEach(noteData => {
                const { id, title, content, timestamp } = noteData;
                const color = getRandomColor();

                const card = document.createElement('div');
                card.className = 'note-card';
                card.style.backgroundColor = color.bg;
                card.style.borderTopColor = color.border;
                
                card.innerHTML = `
                    <h3>${escapeHtml(title)}</h3>
                    <p>${escapeHtml(content)}</p>
                    <div class="timestamp">${formatDate(timestamp)}</div>
                    <div class="note-actions">
                        <button class="edit-btn">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="delete-btn">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                `;

                // Delete note
                card.querySelector('.delete-btn').addEventListener('click', () => {
                    Swal.fire({
                        title: 'Are you sure?',
                        text: "This note will be deleted!",
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonColor: '#8b4513',
                        cancelButtonColor: '#6c757d',
                        confirmButtonText: 'Yes, delete it!'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            deleteDoc(doc(db, 'notes', id))
                                .then(() => Swal.fire({ 
                                    icon: 'success', 
                                    title: 'Deleted', 
                                    showConfirmButton: false, 
                                    timer: 1000 
                                }))
                                .catch(err => Swal.fire({ 
                                    icon: 'error', 
                                    title: 'Error', 
                                    text: 'Failed to delete note.',
                                    confirmButtonColor: '#8b4513'
                                }));
                        }
                    });
                });

                // Edit note
                card.querySelector('.edit-btn').addEventListener('click', () => {
                    Swal.fire({
                        title: 'Edit Note',
                        html: `
                            <div class="form-group">
                                <label for="swal-title">Title</label>
                                <input id="swal-title" class="swal2-input" value="${escapeHtml(title)}">
                            </div>
                            <div class="form-group">
                                <label for="swal-content">Content</label>
                                <textarea id="swal-content" class="swal2-textarea" style="height: 150px;">${escapeHtml(content)}</textarea>
                            </div>
                        `,
                        focusConfirm: false,
                        showCancelButton: true,
                        confirmButtonColor: '#8b4513',
                        cancelButtonColor: '#6c757d',
                        preConfirm: () => {
                            const newTitle = document.getElementById('swal-title').value.trim();
                            const newContent = document.getElementById('swal-content').value.trim();
                            if (!newTitle || !newContent) { 
                                Swal.showValidationMessage('Both fields are required'); 
                                return false;
                            }
                            return { newTitle, newContent };
                        }
                    }).then(result => {
                        if (result.isConfirmed) {
                            updateDoc(doc(db, 'notes', id), { 
                                title: result.value.newTitle, 
                                content: result.value.newContent 
                            })
                                .then(() => Swal.fire({ 
                                    icon: 'success', 
                                    title: 'Updated', 
                                    showConfirmButton: false, 
                                    timer: 1000 
                                }))
                                .catch(err => Swal.fire({ 
                                    icon: 'error', 
                                    title: 'Error', 
                                    text: 'Failed to update note.',
                                    confirmButtonColor: '#8b4513'
                                }));
                        }
                    });
                });

                notesList.appendChild(card);
            });
        });

        // Escape HTML helper
        function escapeHtml(text) {
            return text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }