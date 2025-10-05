const notesContainer = document.getElementById('notes-container');
const addNoteBtn = document.getElementById('add-note-btn');
const themeToggle = document.getElementById('theme-toggle');

// Array of available colors
const NOTE_COLORS = ['yellow', 'pink', 'blue', 'green', 'purple', 'orange'];

// --- Helper Functions (Same as before) ---
const getNotes = () => {
    return JSON.parse(localStorage.getItem('sticky-notes') || '[]');
};

const saveNotes = (notes) => {
    localStorage.setItem('sticky-notes', JSON.stringify(notes));
};

const getRandomRotation = () => {
    return `${(Math.random() * 3 - 1.5).toFixed(2)}deg`;
};

const getTimestamp = () => {
    return new Date().toLocaleString();
};


// --- Core Note Functionality (UPDATED) ---

// New function to handle color change
const updateNoteColor = (id, newColor, element) => {
    const notes = getNotes();
    const targetNote = notes.find(note => note.id === id);

    if (targetNote) {
        // 1. Update the data
        targetNote.color = newColor;
        targetNote.lastUpdated = getTimestamp();
        saveNotes(notes);

        // 2. Update the DOM element classes
        element.classList.remove(...NOTE_COLORS.map(c => `color-${c}`)); // Remove all existing color classes
        element.classList.add(`color-${newColor}`); // Add the new color class
        
        // 3. Update the timestamp display
        element.querySelector('.note-timestamp').textContent = `Last Updated: ${targetNote.lastUpdated}`;

        // 4. Update the color picker UI
        element.querySelectorAll('.color-dot').forEach(dot => {
            dot.classList.remove('selected');
            if (dot.dataset.color === newColor) {
                dot.classList.add('selected');
            }
        });
    }
}


// Creates the HTML element for a single note (UPDATED)
const createNoteElement = (id, content, lastUpdated, color = 'yellow') => {
    const element = document.createElement('div');
    element.classList.add('note', `color-${color}`); // Add the initial color class
    element.setAttribute('data-note-id', id);
    element.style.setProperty('--rotation', getRandomRotation());

    // HTML for the color picker
    const colorPickerHTML = `
        <div class="color-picker">
            ${NOTE_COLORS.map(c => 
                `<span class="color-dot ${c === color ? 'selected' : ''}" data-color="${c}"></span>`
            ).join('')}
        </div>
    `;

    element.innerHTML = `
        ${colorPickerHTML}
        <textarea class="note-content" placeholder="Type your note here...">${content}</textarea>
        <div class="note-footer">
            <span class="note-timestamp">Last Updated: ${lastUpdated}</span>
            <button class="note-delete" title="Delete Note">✕</button>
        </div>
    `;

    // Event listener for content changes (Edit & Real-time Update) (Same as before)
    const textarea = element.querySelector('.note-content');
    textarea.addEventListener('input', () => {
        const newTimestamp = getTimestamp();
        element.querySelector('.note-timestamp').textContent = `Last Updated: ${newTimestamp}`;
        updateNote(id, textarea.value, newTimestamp);
    });

    // Event listener for deletion (Same as before)
    element.querySelector('.note-delete').addEventListener('click', () => {
        deleteNote(id, element);
    });
    
    // **NEW** Event listeners for color selection
    element.querySelectorAll('.color-dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const selectedColor = dot.dataset.color;
            updateNoteColor(id, selectedColor, element);
        });
    });

    return element;
};

// Add a new note to the array and DOM (UPDATED)
const addNote = () => {
    const notes = getNotes();
    const newNote = {
        id: Date.now(),
        content: '',
        lastUpdated: getTimestamp(),
        color: 'yellow', // Default color for new notes
    };

    notes.push(newNote);
    saveNotes(notes);

    const noteElement = createNoteElement(newNote.id, newNote.content, newNote.lastUpdated, newNote.color);
    notesContainer.prepend(noteElement);
    noteElement.querySelector('.note-content').focus();
};

// Update note content and timestamp in the notes array (Same as before)
const updateNote = (id, newContent, newTimestamp) => {
    const notes = getNotes();
    const targetNote = notes.find(note => note.id === id);

    if (targetNote) {
        targetNote.content = newContent;
        targetNote.lastUpdated = newTimestamp;
        saveNotes(notes);
    }
};

// Delete a note from the array and DOM (Same as before)
const deleteNote = (id, element) => {
    element.style.opacity = '0';
    element.style.transform = 'scale(0.5)';

    setTimeout(() => {
        const newNotes = getNotes().filter(note => note.id !== id);
        saveNotes(newNotes);
        element.remove();
    }, 300);
};


// --- Theme Toggle Functionality (Same as before) ---
const toggleTheme = () => {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('sticky-notes-theme', newTheme);
};

// --- Initialization (UPDATED to pass the color) ---

// 1. Load existing notes on page load
getNotes().forEach(note => {
    const element = createNoteElement(note.id, note.content, note.lastUpdated, note.color);
    notesContainer.appendChild(element);
});

// 2. Load saved theme or default to light
const savedTheme = localStorage.getItem('sticky-notes-theme') || 'light';
document.body.setAttribute('data-theme', savedTheme);

// 3. Attach event listeners
addNoteBtn.addEventListener('click', addNote);
themeToggle.addEventListener('click', toggleTheme);