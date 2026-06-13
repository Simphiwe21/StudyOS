(function() {
    const starfieldContainer = document.getElementById('starfield');
    if (starfieldContainer) {
        for (let i = 0; i < 100; i++) {
            const starElement = document.createElement('div');
            starElement.className = 'star';
            const starSize = Math.random() < 0.8 ? 1 : 2;
            const starOpacity = (0.2 + Math.random() * 0.6).toFixed(2);
            const animationDuration = (2 + Math.random() * 4).toFixed(1) + 's';
            starElement.style.cssText = `width:${starSize}px;height:${starSize}px;top:${Math.random() * 100}%;left:${Math.random() * 100}%;--opacity:${starOpacity};--duration:${animationDuration}`;
            starfieldContainer.appendChild(starElement);
        }
    }
})();

// ============================================
// DATA MODELS
// ============================================

let assignmentData = [
    { id: 1, title: 'HCI Research Report: POE Part 2', subject: 'HCIN6222', dueDate: '25 May 2026', priority: 'high', type: 'POE', completed: false },
    { id: 2, title: 'IRIT7311 Formative Assessment', subject: 'Introduction to Research', dueDate: '20 May 2026', priority: 'high', type: 'Assignment', completed: false },
    { id: 3, title: 'StudyOS Prototype Development', subject: 'HCIN6222', dueDate: '25 May 2026', priority: 'high', type: 'Project', completed: false },
    { id: 4, title: 'ITRM7311 Assignment 2', subject: 'IT Risk Management', dueDate: '18 June 2026', priority: 'medium', type: 'Assignment', completed: false },
    { id: 5, title: 'BUSA7321 Business Analysis', subject: 'Business Analysis', dueDate: '22 June 2026', priority: 'medium', type: 'Assignment', completed: false },
    { id: 6, title: 'Programming Project', subject: 'PROG7311', dueDate: '25 June 2026', priority: 'medium', type: 'Project', completed: false },
    { id: 7, title: 'MongoDB Database Design', subject: 'DABA7311', dueDate: '30 May 2026', priority: 'low', type: 'Project', completed: false },
    { id: 8, title: 'HCI Research Report: POE Part 1', subject: 'HCIN6222', dueDate: '28 April 2026', priority: 'low', type: 'POE', completed: true }
];

let studyNotes = [
    { 
        id: 1, 
        title: 'Usability Goals Summary', 
        subject: 'HCIN6222', 
        content: 'Effectiveness, Efficiency, Safety, Utility, Learnability, Memorability. These six usability goals form the foundation of user-centered design as defined by Preece, Rogers and Sharp (2015).',
        date: '10 April 2026' 
    }
];

// NEW: Social Posts Data
let socialPosts = [
    {
        id: 1,
        username: 'Wandile N.',
        userAvatar: 'WN',
        content: 'Just completed the WCAG 2.0 compliance section for our group project. Accessibility matters! ♿',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        cheers: 5,
        cheeredBy: [],
        comments: []
    },
    {
        id: 2,
        username: 'Aziwe M.',
        userAvatar: 'AM',
        content: 'Study session completed: 4 Pomodoro rounds on HCI usability goals. Feeling productive! 🔥',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        cheers: 12,
        cheeredBy: [],
        comments: []
    },
    {
        id: 3,
        username: 'You',
        userAvatar: 'JS',
        content: 'Submitted my POE Part 2 draft for review. Looking forward to feedback! 📚✨',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        cheers: 8,
        cheeredBy: [],
        comments: []
    }
];

let nextAssignmentId = 9;
let nextNoteId = 2;
let nextPostId = 4;
let undoHistoryStack = [];

let timerIntervalReference = null;
let timerCurrentSeconds = 1500;
let timerTotalSeconds = 1500;
let isTimerRunning = false;
let activeTimerMode = 'pomodoro';
let focusSessionCount = 0;

let currentCalendarYear = 2026;
let currentCalendarMonth = 6;

let speechRecognitionInstance = null;
let isRecordingAudio = false;

const poeChecklistItems = [
    { label: 'Usability Goals Documentation', completed: true },
    { label: 'User Experience Requirements', completed: true },
    { label: 'Design Principles Implementation', completed: true },
    { label: 'Interaction Types Analysis', completed: true },
    { label: 'Social Interaction Features', completed: true },
    { label: 'Emotional Design Elements', completed: true },
    { label: 'WCAG 2.0 Compliance', completed: true },
    { label: 'Prototype Code Development', completed: true }
];

// ============================================
// HELPER FUNCTIONS
// ============================================

function displayToastMessage(message, isError = false) {
    const toastElement = document.getElementById('toast');
    toastElement.textContent = message;
    toastElement.classList.add('show');
    if (isError) {
        toastElement.style.borderColor = 'var(--color-danger)';
    } else {
        toastElement.style.borderColor = 'var(--color-accent-primary)';
    }
    setTimeout(() => {
        toastElement.classList.remove('show');
        toastElement.style.borderColor = 'var(--color-accent-primary)';
    }, 4000);
}

function launchConfetti() {
    for (let i = 0; i < 80; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.background = `hsl(${Math.random() * 360}, 80%, 65%)`;
        confetti.style.width = (Math.random() * 10 + 5) + 'px';
        confetti.style.height = (Math.random() * 10 + 5) + 'px';
        confetti.style.animationDuration = (Math.random() * 1.5 + 1) + 's';
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 2500);
    }
}

function playCelebrationSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = 880;
        gainNode.gain.value = 0.2;
        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.8);
        oscillator.stop(audioContext.currentTime + 0.8);
    } catch(e) { console.log('Audio not supported'); }
}

function formatRelativeTime(timestamp) {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

function saveStateToUndo() {
    undoHistoryStack.push(JSON.parse(JSON.stringify(assignmentData)));
    if (undoHistoryStack.length > 5) {
        undoHistoryStack.shift();
    }
}

function undoLastAction() {
    if (undoHistoryStack.length > 0) {
        assignmentData = undoHistoryStack.pop();
        renderAllAssignments();
        renderDashboardView();
        displayToastMessage('✓ Undo completed. Previous state restored.');
    } else {
        displayToastMessage('No actions available to undo.', true);
    }
}

// ============================================
// KEYBOARD SHORTCUTS (Flexibility & Efficiency)
// ============================================

document.addEventListener('keydown', function(event) {
    // Ctrl + Shift shortcuts
    if (event.ctrlKey && event.shiftKey) {
        switch(event.key.toLowerCase()) {
            case 'a':
                event.preventDefault();
                openModal();
                displayToastMessage('Shortcut: New Assignment (Ctrl+Shift+A)');
                break;
            case 't':
                event.preventDefault();
                setActiveView('timer');
                displayToastMessage('Shortcut: Focus Timer (Ctrl+Shift+T)');
                break;
            case 'k':
                event.preventDefault();
                setActiveView('ai');
                displayToastMessage('Shortcut: AI Assistant (Ctrl+Shift+K)');
                break;
            case 's':
                event.preventDefault();
                if (document.getElementById('notesView').classList.contains('active')) {
                    saveStudyNote();
                }
                break;
        }
    }
    // Alt shortcuts for navigation
    if (event.altKey) {
        event.preventDefault();
        switch(event.key) {
            case '1': setActiveView('dashboard'); break;
            case '2': setActiveView('assignments'); break;
            case '3': setActiveView('timer'); break;
            case '4': setActiveView('notes'); break;
            case '5': setActiveView('calendar'); break;
            case '6': setActiveView('ai'); break;
            case '7': setActiveView('social'); break;
            case 'z': undoLastAction(); break;
        }
    }
    // Ctrl + Z for undo
    if (event.ctrlKey && event.key === 'z') {
        event.preventDefault();
        undoLastAction();
    }
});

// ============================================
// VIEW MANAGEMENT
// ============================================

function setActiveView(viewName) {
    const allViews = document.querySelectorAll('.view');
    const allNavItems = document.querySelectorAll('.nav-item');
    
    allViews.forEach(view => view.classList.remove('active'));
    allNavItems.forEach(item => item.classList.remove('active'));
    
    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) targetView.classList.add('active');
    
    const targetNav = document.getElementById(`nav-${viewName}`);
    if (targetNav) targetNav.classList.add('active');
    
    const pageTitleMap = {
        'dashboard': 'Mission Control',
        'assignments': 'Assignment Board',
        'timer': 'Focus Timer',
        'notes': 'Study Notes',
        'calendar': 'Academic Calendar',
        'ai': 'AI Study Assistant',
        'social': 'Accountability Feed'
    };
    
    const titleElement = document.getElementById('pageTitle');
    if (titleElement && pageTitleMap[viewName]) {
        titleElement.textContent = pageTitleMap[viewName];
    }
    
    if (viewName === 'assignments') renderAllAssignments();
    if (viewName === 'dashboard') renderDashboardView();
    if (viewName === 'notes') renderAllNotes();
    if (viewName === 'calendar') renderCalendarView();
    if (viewName === 'ai') renderPoeChecklist();
    if (viewName === 'social') renderSocialFeed();
}

// ============================================
// DASHBOARD (with Emotional Design - Reflective Level)
// ============================================

function renderDashboardView() {
    const pendingAssignments = assignmentData.filter(item => !item.completed);
    const completedAssignments = assignmentData.filter(item => item.completed);
    
    const today = new Date();
    const overdueItems = assignmentData.filter(item => {
        if (item.completed) return false;
        const dueDateObj = new Date(item.dueDate);
        return dueDateObj < today && item.priority === 'high';
    });
    
    document.getElementById('overdueCount').textContent = overdueItems.length;
    document.getElementById('weekDueCount').textContent = pendingAssignments.filter(item => item.priority === 'high').length;
    document.getElementById('completedCount').textContent = completedAssignments.length;
    
    const urgentListContainer = document.getElementById('urgentTaskList');
    if (urgentListContainer) {
        const urgentTasks = assignmentData.filter(item => !item.completed && item.priority === 'high').slice(0, 3);
        urgentListContainer.innerHTML = urgentTasks.map(task => `
            <div class="assignment-card">
                <div class="priority-indicator high"></div>
                <div class="assignment-info">
                    <div class="assignment-title">${escapeHtml(task.title)}</div>
                    <div class="assignment-subject">${task.subject}</div>
                </div>
                <div class="due-date-badge">Due ${formatDateShort(task.dueDate)}</div>
            </div>
        `).join('') || '<div style="padding: 0.5rem 0; color: var(--color-text-dim);">✨ No urgent tasks pending. Great job!</div>';
    }
    
    const streakVisualization = document.getElementById('streakVisualization');
    if (streakVisualization) {
        const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        streakVisualization.innerHTML = weekDays.map((day, index) => {
            let statusClass = 'missed';
            if (index < 5) statusClass = 'completed';
            if (index === 5) statusClass = 'today';
            return `<div class="streak-dot ${statusClass}"></div>`;
        }).join('');
    }
    
    const workloadContainer = document.getElementById('subjectWorkload');
    if (workloadContainer) {
        const subjectCount = {};
        assignmentData.filter(item => !item.completed).forEach(item => {
            subjectCount[item.subject] = (subjectCount[item.subject] || 0) + 1;
        });
        workloadContainer.innerHTML = Object.entries(subjectCount).map(([subject, count]) => `
            <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; font-size: 12px;">
                    <span>${subject}</span>
                    <span>${count} tasks</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${Math.min(100, (count / assignmentData.length) * 100)}%"></div>
                </div>
            </div>
        `).join('') || '<div>No active subjects</div>';
    }
    
    // Emotional Design - Reflective Level: Personalised weekly reflection
    const completedThisWeekCount = assignmentData.filter(item => item.completed).length;
    const weeklyProgressDiv = document.getElementById('weeklyProgressCard');
    if (weeklyProgressDiv) {
        let encouragementMessage = '';
        let emojiIcon = '';
        let reflectionQuote = '';
        
        if (completedThisWeekCount > 5) {
            encouragementMessage = 'Exceptional progress this week. You are building real academic momentum.';
            emojiIcon = '🏆';
            reflectionQuote = '"The future depends on what you do today." — Mahatma Gandhi';
        } else if (completedThisWeekCount > 2) {
            encouragementMessage = 'Good progress. Every completed task brings you closer to your goals.';
            emojiIcon = '📈';
            reflectionQuote = '"Small daily improvements are the key to staggering long-term results."';
        } else {
            encouragementMessage = 'Small consistent steps lead to significant results. Try completing one more task today.';
            emojiIcon = '🌱';
            reflectionQuote = '"Start where you are. Use what you have. Do what you can."';
        }
        
        weeklyProgressDiv.innerHTML = `
            <div class="progress-indicator">
                <div class="progress-emoji">${emojiIcon}</div>
                <div class="progress-text">
                    <div class="progress-title">${completedThisWeekCount} tasks completed this week</div>
                    <div class="progress-message">${encouragementMessage}</div>
                    <div style="font-size: 10px; color: var(--color-text-dim); margin-top: 6px; font-style: italic;">${reflectionQuote}</div>
                </div>
            </div>
        `;
    }
    
    const currentHour = new Date().getHours();
    const greetingText = document.getElementById('greetingTime');
    if (greetingText) {
        greetingText.textContent = currentHour < 12 ? 'morning' : (currentHour < 17 ? 'afternoon' : 'evening');
    }
    
    const dateDisplay = document.getElementById('currentDateDisplay');
    if (dateDisplay) {
        dateDisplay.textContent = new Date().toLocaleDateString('en-ZA', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }
    
    const streakValueElement = document.getElementById('streakValue');
    if (streakValueElement) {
        streakValueElement.textContent = `${Math.min(7, completedThisWeekCount + 1)} days`;
    }
}

// ============================================
// ASSIGNMENTS
// ============================================

function renderAllAssignments() {
    const priorityLevels = ['high', 'medium', 'low'];
    
    priorityLevels.forEach(level => {
        const containerId = level === 'high' ? 'highPriorityList' : (level === 'medium' ? 'mediumPriorityList' : 'lowPriorityList');
        const container = document.getElementById(containerId);
        
        if (container) {
            let filteredAssignments;
            if (level === 'low') {
                filteredAssignments = assignmentData.filter(item => item.completed || item.priority === level);
            } else {
                filteredAssignments = assignmentData.filter(item => item.priority === level && !item.completed);
            }
            
            container.innerHTML = filteredAssignments.map(assignment => `
                <div class="assignment-card ${assignment.completed ? 'completed' : ''}">
                    <div class="priority-indicator ${getPriorityClass(assignment.priority)}"></div>
                    <div class="assignment-info">
                        <div class="assignment-title">${escapeHtml(assignment.title)}</div>
                        <div class="assignment-subject">${assignment.subject}</div>
                    </div>
                    <div class="due-date-badge">Due ${formatDateShort(assignment.dueDate)}</div>
                    <button class="complete-checkbox ${assignment.completed ? 'checked' : ''}" onclick="toggleAssignmentCompletion(${assignment.id}, event)" aria-label="${assignment.completed ? 'Mark incomplete' : 'Mark complete'}">✓</button>
                    <button class="delete-button" onclick="deleteAssignmentItem(${assignment.id}, event)" aria-label="Delete assignment">×</button>
                </div>
            `).join('') || '<div style="padding: 0.5rem 0; color: var(--color-text-dim);">No assignments in this category</div>';
        }
    });
}

function getPriorityClass(priority) {
    const priorityMap = { 'high': 'high', 'medium': 'medium', 'low': 'low' };
    return priorityMap[priority] || 'low';
}

function formatDateShort(dateString) {
    if (!dateString) return 'TBD';
    const parts = dateString.split(' ');
    if (parts.length >= 2) {
        return `${parts[0]} ${parts[1].substring(0, 3)}`;
    }
    return dateString;
}

function toggleAssignmentCompletion(assignmentId, event) {
    event.stopPropagation();
    saveStateToUndo();
    const targetAssignment = assignmentData.find(item => item.id === assignmentId);
    if (targetAssignment) {
        targetAssignment.completed = !targetAssignment.completed;
        renderAllAssignments();
        renderDashboardView();
        
        if (targetAssignment.completed) {
            displayToastMessage('🎉 Task marked as complete! Well done!');
            launchConfetti();
            playCelebrationSound();
        } else {
            displayToastMessage('Task moved back to active status.');
        }
    }
}

function deleteAssignmentItem(assignmentId, event) {
    event.stopPropagation();
    const confirmDelete = confirm('Delete this assignment? You can restore it using the Undo button (Ctrl+Z).');
    if (confirmDelete) {
        saveStateToUndo();
        assignmentData = assignmentData.filter(item => item.id !== assignmentId);
        renderAllAssignments();
        renderDashboardView();
        displayToastMessage('Assignment deleted. Use Undo (Ctrl+Z) to restore.');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function openModal() {
    document.getElementById('addModal').classList.add('open');
}

function closeModal() {
    document.getElementById('addModal').classList.remove('open');
    document.getElementById('newTitle').value = '';
    document.getElementById('newDue').value = '';
}

function addAssignment() {
    const titleInput = document.getElementById('newTitle');
    const title = titleInput.value.trim();
    
    if (!title) {
        displayToastMessage('Please enter an assignment title', true);
        return;
    }
    
    saveStateToUndo();
    
    const newAssignment = {
        id: nextAssignmentId++,
        title: title,
        subject: document.getElementById('newSubject').value,
        dueDate: document.getElementById('newDue').value || '30 June 2026',
        priority: document.getElementById('newPriority').value,
        type: document.getElementById('newType').value,
        completed: false
    };
    
    assignmentData.push(newAssignment);
    closeModal();
    renderAllAssignments();
    renderDashboardView();
    displayToastMessage('✓ New assignment created successfully');
    setActiveView('assignments');
}

// ============================================
// SOCIAL INTERACTION - ACCOUNTABILITY FEED
// ============================================

function openPostModal() {
    document.getElementById('postModal').classList.add('open');
}

function closePostModal() {
    document.getElementById('postModal').classList.remove('open');
    document.getElementById('newPostContent').value = '';
}

function createSocialPost() {
    const content = document.getElementById('newPostContent').value.trim();
    if (!content) {
        displayToastMessage('Please write something to share with your study community.', true);
        return;
    }
    
    const newPost = {
        id: nextPostId++,
        username: 'You',
        userAvatar: 'JS',
        content: content,
        timestamp: new Date().toISOString(),
        cheers: 0,
        cheeredBy: [],
        comments: []
    };
    
    socialPosts.unshift(newPost);
    closePostModal();
    renderSocialFeed();
    setActiveView('social');
    displayToastMessage('🎉 Your post has been shared with your study group!');
    launchConfetti();
}

function renderSocialFeed() {
    const feedContainer = document.getElementById('socialFeedContainer');
    if (!feedContainer) return;
    
    if (socialPosts.length === 0) {
        feedContainer.innerHTML = `
            <div class="card" style="text-align: center; padding: 2rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">👥</div>
                <h3>No posts yet</h3>
                <p>Be the first to share your study progress!</p>
                <button class="btn-primary" onclick="openPostModal()">+ Share Update</button>
            </div>
        `;
        return;
    }
    
    feedContainer.innerHTML = socialPosts.map(post => `
        <div class="social-post card" data-post-id="${post.id}">
            <div class="social-post-header">
                <div class="social-post-avatar">${post.userAvatar}</div>
                <div class="social-post-info">
                    <div class="social-post-username">${escapeHtml(post.username)}</div>
                    <div class="social-post-time">${formatRelativeTime(post.timestamp)}</div>
                </div>
            </div>
            <div class="social-post-content">
                ${escapeHtml(post.content)}
            </div>
            <div class="social-post-actions">
                <button class="social-cheer-btn ${post.cheeredBy.includes('currentUser') ? 'cheered' : ''}" 
                        onclick="cheerPost(${post.id})" 
                        aria-label="Cheer for this post">
                    🎉 Cheer (${post.cheers})
                </button>
                <button class="social-comment-btn" onclick="openCommentModal(${post.id})" aria-label="Comment on this post">
                    💬 Comment (${post.comments.length})
                </button>
            </div>
            ${post.comments.length > 0 ? `
                <div class="social-post-comments">
                    ${post.comments.slice(0, 2).map(comment => `
                        <div class="social-comment">
                            <strong>${escapeHtml(comment.username)}:</strong> ${escapeHtml(comment.content)}
                            <span class="social-comment-time">${formatRelativeTime(comment.timestamp)}</span>
                        </div>
                    `).join('')}
                    ${post.comments.length > 2 ? `<div class="social-view-more" onclick="viewAllComments(${post.id})">View all ${post.comments.length} comments →</div>` : ''}
                </div>
            ` : ''}
        </div>
    `).join('');
}

function cheerPost(postId) {
    const post = socialPosts.find(p => p.id === postId);
    if (post) {
        if (post.cheeredBy.includes('currentUser')) {
            post.cheers--;
            post.cheeredBy = post.cheeredBy.filter(u => u !== 'currentUser');
            displayToastMessage('You removed your cheer from this post.');
        } else {
            post.cheers++;
            post.cheeredBy.push('currentUser');
            displayToastMessage('🎉 You cheered for this post! Keep supporting your study peers.');
            launchConfetti();
        }
        renderSocialFeed();
    }
}

function openCommentModal(postId) {
    const comment = prompt('Write your comment to support your study peer:');
    if (comment && comment.trim()) {
        const post = socialPosts.find(p => p.id === postId);
        if (post) {
            post.comments.push({
                username: 'You',
                content: comment.trim(),
                timestamp: new Date().toISOString()
            });
            renderSocialFeed();
            displayToastMessage('💬 Comment added! Your peer will appreciate the support.');
        }
    }
}

function viewAllComments(postId) {
    const post = socialPosts.find(p => p.id === postId);
    if (post && post.comments.length > 0) {
        let commentList = 'Comments:\n\n';
        post.comments.forEach(c => {
            commentList += `${c.username}: ${c.content}\n   (${formatRelativeTime(c.timestamp)})\n\n`;
        });
        alert(commentList);
    }
}

// ============================================
// STUDY NOTES
// ============================================

function renderAllNotes() {
    const notesGrid = document.getElementById('notesGridContainer');
    if (notesGrid) {
        notesGrid.innerHTML = studyNotes.map(note => `
            <div class="note-card">
                <div class="note-title">${escapeHtml(note.title)}</div>
                <div class="note-preview">${escapeHtml(note.content.substring(0, 80))}...</div>
                <div class="note-footer">
                    <span class="tag">${note.subject}</span>
                    <span>${note.date}</span>
                </div>
            </div>
        `).join('');
    }
}

function saveStudyNote() {
    const titleInput = document.getElementById('noteTitleInput');
    const contentInput = document.getElementById('noteContentInput');
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    
    if (!title || !content) {
        displayToastMessage('Please provide both a title and content for your note', true);
        return;
    }
    
    const newNote = {
        id: nextNoteId++,
        title: title,
        content: content,
        subject: document.getElementById('noteSubjectSelect').value,
        date: new Date().toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    
    studyNotes.unshift(newNote);
    renderAllNotes();
    titleInput.value = '';
    contentInput.value = '';
    displayToastMessage('📝 Study note saved successfully!');
}

function createNewNote() {
    document.getElementById('noteTitleInput').focus();
}

// ============================================
// FOCUS TIMER (with Emotional Design - Behavioural Level)
// ============================================

function setTimerMode(mode) {
    activeTimerMode = mode;
    let durationSeconds = 1500;
    
    if (mode === 'pomodoro') durationSeconds = 1500;
    else if (mode === 'shortBreak') durationSeconds = 300;
    else if (mode === 'longBreak') durationSeconds = 900;
    
    timerTotalSeconds = durationSeconds;
    timerCurrentSeconds = durationSeconds;
    
    if (timerIntervalReference) {
        clearInterval(timerIntervalReference);
        isTimerRunning = false;
    }
    
    updateTimerDisplay();
    
    document.querySelectorAll('.timer-mode').forEach(btn => btn.classList.remove('active'));
    const activeButton = document.getElementById(`${mode}Mode`);
    if (activeButton) activeButton.classList.add('active');
    
    const toggleButton = document.getElementById('timerToggleBtn');
    if (toggleButton) toggleButton.textContent = 'Start';
}

function toggleTimer() {
    if (isTimerRunning) {
        clearInterval(timerIntervalReference);
        isTimerRunning = false;
        document.getElementById('timerToggleBtn').textContent = 'Start';
        displayToastMessage('Timer paused. Come back soon!');
    } else {
        isTimerRunning = true;
        document.getElementById('timerToggleBtn').textContent = 'Pause';
        timerIntervalReference = setInterval(() => {
            if (timerCurrentSeconds <= 0) {
                clearInterval(timerIntervalReference);
                isTimerRunning = false;
                
                // Emotional Design - Celebration on completion
                displayToastMessage('🎉 Focus session completed! Amazing work!');
                launchConfetti();
                playCelebrationSound();
                focusSessionCount++;
                
                const focusHoursElem = document.getElementById('totalFocusHours');
                if (focusHoursElem) {
                    const currentHours = parseFloat(focusHoursElem.textContent) || 12.5;
                    focusHoursElem.textContent = (currentHours + 0.5).toFixed(1);
                }
                resetTimer();
            } else {
                timerCurrentSeconds--;
                updateTimerDisplay();
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timerIntervalReference);
    isTimerRunning = false;
    timerCurrentSeconds = timerTotalSeconds;
    updateTimerDisplay();
    document.getElementById('timerToggleBtn').textContent = 'Start';
}

function updateTimerDisplay() {
    const minutes = Math.floor(timerCurrentSeconds / 60).toString().padStart(2, '0');
    const seconds = (timerCurrentSeconds % 60).toString().padStart(2, '0');
    document.getElementById('timerDisplay').textContent = `${minutes}:${seconds}`;
    
    const circumference = 553;
    const offset = circumference * (1 - (timerCurrentSeconds / timerTotalSeconds));
    const progressRing = document.getElementById('timerProgressRing');
    if (progressRing) progressRing.style.strokeDashoffset = offset;
}

// ============================================
// CALENDAR
// ============================================

function renderCalendarView() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthLabel = document.getElementById('calendarMonthLabel');
    if (monthLabel) {
        monthLabel.textContent = `${monthNames[currentCalendarMonth - 1]} ${currentCalendarYear}`;
    }
    
    const calendarGrid = document.getElementById('calendarGrid');
    if (!calendarGrid) return;
    
    const weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    let gridHtml = weekDays.map(day => `<div class="calendar-day-header">${day}</div>`).join('');
    
    const firstDayOfMonth = new Date(currentCalendarYear, currentCalendarMonth - 1, 1);
    let startOffset = firstDayOfMonth.getDay();
    startOffset = startOffset === 0 ? 6 : startOffset - 1;
    
    const daysInMonth = new Date(currentCalendarYear, currentCalendarMonth, 0).getDate();
    const daysInPreviousMonth = new Date(currentCalendarYear, currentCalendarMonth - 1, 0).getDate();
    const today = new Date();
    
    for (let i = 0; i < startOffset; i++) {
        const prevMonthDay = daysInPreviousMonth - startOffset + i + 1;
        gridHtml += `<div class="calendar-day other-month">${prevMonthDay}</div>`;
    }
    
    const deadlineMap = {};
    assignmentData.filter(item => !item.completed).forEach(item => {
        const dueDateObj = new Date(item.dueDate);
        if (dueDateObj.getFullYear() === currentCalendarYear && dueDateObj.getMonth() + 1 === currentCalendarMonth) {
            deadlineMap[dueDateObj.getDate()] = true;
        }
    });
    
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = currentCalendarYear === today.getFullYear() && currentCalendarMonth === today.getMonth() + 1 && day === today.getDate();
        const hasDeadline = deadlineMap[day];
        gridHtml += `
            <div class="calendar-day ${isToday ? 'today' : ''} ${hasDeadline ? 'has-deadline' : ''}">
                ${day}
                ${hasDeadline ? '<div class="deadline-dot"></div>' : ''}
            </div>
        `;
    }
    
    calendarGrid.innerHTML = gridHtml;
    
    const upcomingContainer = document.getElementById('upcomingDeadlinesList');
    if (upcomingContainer) {
        upcomingContainer.innerHTML = assignmentData.filter(item => !item.completed).slice(0, 4).map(item => `
            <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--color-border-subtle);">
                ${item.title} <span style="color: var(--color-text-secondary); float: right;">${formatDateShort(item.dueDate)}</span>
            </div>
        `).join('') || '<div>No upcoming deadlines</div>';
    }
    
    const examContainer = document.getElementById('examCountdownDisplay');
    if (examContainer) {
        const finalExamDate = new Date(2026, 4, 15);
        const supplementaryDate = new Date(2026, 5, 10);
        const daysToFinal = Math.ceil((finalExamDate - new Date()) / (1000 * 60 * 60 * 24));
        const daysToSupplementary = Math.ceil((supplementaryDate - new Date()) / (1000 * 60 * 60 * 24));
        examContainer.innerHTML = `
            <div style="margin-bottom: 0.5rem;">Final Examinations: ${daysToFinal} days remaining</div>
            <div>Supplementary Examinations: ${daysToSupplementary} days remaining</div>
        `;
    }
}

function navigateCalendar(direction) {
    currentCalendarMonth += direction;
    if (currentCalendarMonth > 12) {
        currentCalendarMonth = 1;
        currentCalendarYear++;
    } else if (currentCalendarMonth < 1) {
        currentCalendarMonth = 12;
        currentCalendarYear--;
    }
    renderCalendarView();
}

// ============================================
// AI ASSISTANT
// ============================================

function renderPoeChecklist() {
    const checklistContainer = document.getElementById('poeChecklistContainer');
    if (checklistContainer) {
        checklistContainer.innerHTML = poeChecklistItems.map((item, index) => `
            <div style="display: flex; align-items: center; gap: 8px; margin: 8px 0; cursor: pointer;" onclick="togglePoeItem(${index})">
                <div style="width: 18px; height: 18px; border-radius: 4px; border: 1.5px solid ${item.completed ? 'var(--color-success)' : 'var(--color-text-dim)'}; background: ${item.completed ? 'var(--color-success)' : 'transparent'}; display: flex; align-items: center; justify-content: center;">
                    ${item.completed ? '✓' : ''}
                </div>
                <div style="text-decoration: ${item.completed ? 'line-through' : 'none'}; color: ${item.completed ? 'var(--color-text-secondary)' : 'var(--color-text-primary)'};">${item.label}</div>
            </div>
        `).join('');
    }
}

function togglePoeItem(index) {
    poeChecklistItems[index].completed = !poeChecklistItems[index].completed;
    renderPoeChecklist();
    displayToastMessage(poeChecklistItems[index].completed ? '✓ Section marked as complete' : 'Section reopened for review');
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInputField');
    const userMessage = chatInput.value.trim();
    
    if (!userMessage) {
        displayToastMessage('Please enter a question to ask the AI assistant', true);
        return;
    }
    
    addMessageToChat(userMessage, 'user');
    chatInput.value = '';
    
    setTimeout(() => {
        const lowerMessage = userMessage.toLowerCase();
        let aiResponse = '';
        
        if (lowerMessage.includes('wcag')) {
            aiResponse = 'WCAG 2.0 (Web Content Accessibility Guidelines) is built on four core principles known as POUR: Perceivable, Operable, Understandable, and Robust. These guidelines ensure web content is accessible to all users, including those with disabilities. Would you like me to elaborate on any of these principles?';
        } else if (lowerMessage.includes('usability')) {
            aiResponse = 'According to Preece, Rogers and Sharp (2015), the six usability goals are: Effectiveness (accuracy of task completion), Efficiency (speed of task completion), Safety (error prevention and recovery), Utility (range of functions provided), Learnability (ease of learning for new users), and Memorability (ease of remembering after non-use). Your StudyOS prototype implements all six through features like the Undo button for safety and consistent navigation for memorability.';
        } else if (lowerMessage.includes('peer') || lowerMessage.includes('group') || lowerMessage.includes('social')) {
            aiResponse = 'Collaborative learning has been shown to improve knowledge retention by up to 90% when students explain concepts to each other. Your StudyOS Accountability Feed allows you to share progress and receive "Cheers" from peers, which activates social accountability. Research shows that public commitment increases follow-through by 65%. Keep posting your study wins!';
        } else if (lowerMessage.includes('pomodoro')) {
            aiResponse = 'The Pomodoro Technique involves 25 minutes of focused work followed by a 5-minute break. After completing four Pomodoro sessions, take a longer break of 15-30 minutes. This technique helps maintain concentration and prevents mental fatigue. Your StudyOS timer is configured to support this method by default, and it celebrates your completion with confetti!';
        } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelm')) {
            aiResponse = 'Academic stress is common. Research suggests that breaking large tasks into smaller, manageable components significantly reduces anxiety. Take a moment to identify the single most urgent task on your list. Would you like me to help you prioritise your current assignments based on their due dates?';
        } else if (lowerMessage.includes('emotional') || lowerMessage.includes('norman')) {
            aiResponse = 'Norman\'s three levels of emotional design are: Visceral (gut reactions to appearance), Behavioural (satisfaction during use), and Reflective (long-term emotional bonds). StudyOS implements all three: a calming dark theme (visceral), confetti celebrations on task completion (behavioural), and personalised weekly reflections (reflective).';
        } else {
            aiResponse = 'I am your AI Study Assistant. I can provide information on HCI principles (usability goals, design principles, WCAG guidelines), study techniques (Pomodoro, active recall, spaced repetition), and academic planning strategies. What specific topic would you like to explore?';
        }
        
        addMessageToChat(aiResponse, 'ai');
    }, 400);
}

function sendQuickQuestion(questionText) {
    document.getElementById('chatInputField').value = questionText;
    sendChatMessage();
}

function addMessageToChat(messageText, senderRole) {
    const messagesContainer = document.getElementById('chatMessageContainer');
    const messageElement = document.createElement('div');
    messageElement.className = senderRole === 'ai' ? 'message-ai' : 'message-user';
    messageElement.textContent = messageText;
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function activateVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        displayToastMessage('Voice input is not supported in this browser. Please try Chrome or Edge.', true);
        return;
    }
    
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    speechRecognitionInstance = new SpeechRecognitionAPI();
    speechRecognitionInstance.continuous = false;
    speechRecognitionInstance.interimResults = false;
    speechRecognitionInstance.lang = 'en-US';
    
    speechRecognitionInstance.onstart = function() {
        isRecordingAudio = true;
        const voiceButton = document.getElementById('voiceInputBtn');
        voiceButton.classList.add('recording');
        voiceButton.textContent = '⏺';
        displayToastMessage('🎤 Listening... Please speak your question');
    };
    
    speechRecognitionInstance.onresult = function(event) {
        const transcribedText = event.results[0][0].transcript;
        document.getElementById('chatInputField').value = transcribedText;
        displayToastMessage('🎤 Voice input captured. Click Send to submit your question.');
    };
    
    speechRecognitionInstance.onerror = function() {
        displayToastMessage('Voice recognition failed. Please check microphone permissions.', true);
    };
    
    speechRecognitionInstance.onend = function() {
        const voiceButton = document.getElementById('voiceInputBtn');
        voiceButton.classList.remove('recording');
        voiceButton.textContent = '🎤';
        isRecordingAudio = false;
    };
    
    speechRecognitionInstance.start();
}

function filterSearchResults() {
    const searchQuery = document.getElementById('searchInput').value.toLowerCase();
    if (!searchQuery) {
        renderDashboardView();
        return;
    }
    
    const filteredResults = assignmentData.filter(item => item.title.toLowerCase().includes(searchQuery));
    const urgentListContainer = document.getElementById('urgentTaskList');
    if (urgentListContainer) {
        urgentListContainer.innerHTML = filteredResults.map(task => `
            <div class="assignment-card">
                <div class="priority-indicator ${getPriorityClass(task.priority)}"></div>
                <div class="assignment-info">
                    <div class="assignment-title">${escapeHtml(task.title)}</div>
                    <div class="assignment-subject">${task.subject}</div>
                </div>
                <div class="due-date-badge">Due ${formatDateShort(task.dueDate)}</div>
            </div>
        `).join('') || '<div>No matching assignments found</div>';
    }
}

// ============================================
// STUDY GROUP MODAL
// ============================================

function openStudyGroupModal() {
    document.getElementById('groupModal').classList.add('open');
}

function closeGroupModal() {
    document.getElementById('groupModal').classList.remove('open');
}

function simulateJoinGroup() {
    closeGroupModal();
    displayToastMessage('🚀 Study group feature coming soon! For now, use the Accountability Feed to connect with peers.');
}

// ============================================
// INITIALISATION
// ============================================

renderDashboardView();
renderAllAssignments();
renderAllNotes();
renderCalendarView();
renderPoeChecklist();
renderSocialFeed();
updateTimerDisplay();
setTimerMode('pomodoro');

// Open keyboard shortcuts modal with Ctrl + /
document.addEventListener('keydown', function(event) {
    if (event.ctrlKey && event.key === '/') {
        event.preventDefault();
        openKeyboardModal();
    }
});

function openKeyboardModal() {
    document.getElementById('keyboardModal').classList.add('open');
}

function closeKeyboardModal() {
    document.getElementById('keyboardModal').classList.remove('open');
}