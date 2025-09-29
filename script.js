// Supabase configuration
const SUPABASE_URL = 'https://wzdodbpfdvmsbtwecdvk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind6ZG9kYnBmZHZtc2J0d2VjZHZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNTI0MDAsImV4cCI6MjA3NDYyODQwMH0.HC4XXKA9rqTDq9tGiWuhwqdNtMvvjaL6qvs1RkjGrds';

// Initialize Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Send message function
async function sendTestMessage() {
    const content = document.getElementById('messageContent').value;
    const sender = document.getElementById('senderName').value || 'Anonymous';

    if (!content.trim()) {
        alert('Please enter a message');
        return;
    }

    try {
        const messageData = {
            content: content,
            sender: sender,
            metadata: {
                source: 'web_interface',
                timestamp: new Date().toISOString()
            }
        };

        const { data, error } = await supabase
            .from('messages')
            .insert([messageData])
            .select();

        if (error) {
            if (error.message.includes('schema cache') || error.message.includes('does not exist')) {
                alert('System is being set up. Please try again in a moment.');
                return;
            }
            throw error;
        }

        // Clear form and show success
        document.getElementById('messageContent').value = '';
        document.getElementById('senderName').value = '';
        
        // Show temporary success message
        showTempMessage('Message sent successfully!', 'success');
        loadMessages();
        
    } catch (error) {
        console.error('Error sending message:', error);
        showTempMessage('Error sending message', 'error');
    }
}

// Load messages function
async function loadMessages() {
    const messagesList = document.getElementById('messagesList');

    try {
        const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(20);

        if (error) {
            if (error.message.includes('schema cache') || error.message.includes('does not exist')) {
                messagesList.innerHTML = `
                    <div class="error-state">
                        <p>System is initializing...</p>
                        <p>Please refresh the page in a moment.</p>
                    </div>
                `;
                return;
            }
            throw error;
        }

        // Display messages
        if (messages.length === 0) {
            messagesList.innerHTML = `
                <div class="empty-state">
                    No messages yet. Send the first one!
                </div>
            `;
            return;
        }

        messagesList.innerHTML = messages.map(message => `
            <div class="message-card">
                <div class="message-header">
                    <span class="sender-name">${escapeHtml(message.sender)}</span>
                    <span class="message-time">${formatTime(message.created_at)}</span>
                </div>
                <div class="message-content">${escapeHtml(message.content)}</div>
                ${message.metadata && Object.keys(message.metadata).length > 0 ? `
                    <div class="message-meta">
                        Additional info: ${Object.keys(message.metadata).length} items
                    </div>
                ` : ''}
            </div>
        `).join('');

    } catch (error) {
        console.error('Error loading messages:', error);
        messagesList.innerHTML = `
            <div class="error-state">
                Unable to load messages. Please try again.
            </div>
        `;
    }
}

// Utility functions
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString();
}

function showTempMessage(text, type) {
    const message = document.createElement('div');
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 6px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        background: ${type === 'success' ? '#48bb78' : '#f56565'};
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.remove();
    }, 3000);
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    loadMessages();
    
    // Auto-refresh every 10 seconds
    setInterval(loadMessages, 10000);
    
    // Add enter key support for textarea
    document.getElementById('messageContent').addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            sendTestMessage();
        }
    });
});

// Make functions globally available
window.sendTestMessage = sendTestMessage;
window.loadMessages = loadMessages;