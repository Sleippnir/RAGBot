// AnyoneAI Insurance Chatbot JavaScript

class InsuranceChatbot {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000';
        this.chatHistory = [];
        this.statistics = {
            totalQuestions: 0,
            totalSources: 0,
            totalResponseTime: 0
        };
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadChatHistory();
        this.updateStatistics();
    }
    
    initializeElements() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendButton');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.errorToast = document.getElementById('errorToast');
        this.errorMessage = document.getElementById('errorMessage');
        this.charCount = document.getElementById('charCount');
        this.chatHistoryElement = document.getElementById('chatHistory');
        
        // Statistics elements
        this.totalQuestionsElement = document.getElementById('totalQuestions');
        this.totalSourcesElement = document.getElementById('totalSources');
        this.avgResponseTimeElement = document.getElementById('avgResponseTime');
        this.docCountElement = document.getElementById('doc-count');
    }
    
    setupEventListeners() {
        // Chat input events
        this.chatInput.addEventListener('input', this.handleInputChange.bind(this));
        this.chatInput.addEventListener('keydown', this.handleKeyDown.bind(this));
        
        // Send button
        this.sendButton.addEventListener('click', this.sendMessage.bind(this));
        
        // Auto-resize textarea
        this.chatInput.addEventListener('input', this.autoResizeTextarea.bind(this));
        
        // Load backend stats on startup
        this.loadBackendStats();
    }
    
    handleInputChange() {
        const text = this.chatInput.value;
        this.charCount.textContent = text.length;
        
        // Enable/disable send button
        this.sendButton.disabled = text.trim().length === 0;
    }
    
    handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.sendMessage();
        }
    }
    
    autoResizeTextarea() {
        this.chatInput.style.height = 'auto';
        this.chatInput.style.height = Math.min(this.chatInput.scrollHeight, 120) + 'px';
    }
    
    async sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        // Clear input and disable button
        this.chatInput.value = '';
        this.charCount.textContent = '0';
        this.sendButton.disabled = true;
        this.autoResizeTextarea();
        
        // Remove welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.style.animation = 'fadeOut 0.3s ease-out forwards';
            setTimeout(() => welcomeMessage.remove(), 300);
        }
        
        // Add user message
        this.addMessage(message, 'user');
        
        // Show loading dots in chat
        const loadingMessageId = this.showChatLoading();
        
        try {
            const startTime = Date.now();
            const response = await this.sendToBackend(message);
            const responseTime = Date.now() - startTime;
            
            this.hideChatLoading(loadingMessageId);
            
            // Add bot response
            this.addMessage(response.answer, 'bot', {
                sources: response.sources_used,
                responseTime: Math.round(responseTime / 1000 * 10) / 10
            });
            
            // Update statistics
            this.updateStats(response.sources_used, responseTime);
            
            // Save to history
            this.saveChatToHistory(message, response.answer);
            
        } catch (error) {
            this.hideChatLoading(loadingMessageId);
            this.showError('Error al comunicarse con el servidor. Por favor, inténtalo de nuevo.');
            console.error('Chat error:', error);
        }
    }
    
    async sendToBackend(message) {
        const response = await fetch(`${this.apiBaseUrl}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
    }
    
    addMessage(content, type, metadata = {}) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message';
        
        const avatar = document.createElement('div');
        avatar.className = `message-avatar ${type}`;
        avatar.innerHTML = type === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = `message-content ${type}`;
        messageContent.innerHTML = this.formatMessage(content);
        
        const messageWrapper = document.createElement('div');
        messageWrapper.className = `message-${type}`;
        
        if (type === 'user') {
            messageWrapper.appendChild(messageContent);
            messageWrapper.appendChild(avatar);
        } else {
            messageWrapper.appendChild(avatar);
            messageWrapper.appendChild(messageContent);
            
            // Add metadata for bot messages
            if (metadata.sources || metadata.responseTime) {
                const metaDiv = document.createElement('div');
                metaDiv.className = 'message-meta';
                
                if (metadata.sources) {
                    const sourcesSpan = document.createElement('span');
                    sourcesSpan.className = 'sources-info';
                    sourcesSpan.innerHTML = `<i class="fas fa-file-alt"></i> ${metadata.sources} fuentes`;
                    metaDiv.appendChild(sourcesSpan);
                }
                
                if (metadata.responseTime) {
                    const timeSpan = document.createElement('span');
                    timeSpan.innerHTML = `<i class="fas fa-clock"></i> ${metadata.responseTime}s`;
                    metaDiv.appendChild(timeSpan);
                }
                
                messageWrapper.appendChild(metaDiv);
            }
        }
        
        messageDiv.appendChild(messageWrapper);
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        
        // Add fade-in animation
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateY(20px)';
            messageDiv.style.transition = 'all 0.4s ease-out';
            setTimeout(() => {
                messageDiv.style.opacity = '1';
                messageDiv.style.transform = 'translateY(0)';
            }, 10);
        }, 10);
    }
    
    formatMessage(content) {
        // Convert markdown-like formatting to HTML
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/- (.*?)(?=\n|$)/g, '• $1');
    }
    
    showLoading() {
        this.loadingOverlay.classList.add('show');
    }
    
    hideLoading() {
        this.loadingOverlay.classList.remove('show');
    }
    
    showChatLoading() {
        const loadingId = `loading-${Date.now()}`;
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message';
        messageDiv.id = loadingId;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar bot';
        avatar.innerHTML = '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content bot loading-message';
        messageContent.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
            <span class="loading-text">Pensando...</span>
        `;
        
        const messageWrapper = document.createElement('div');
        messageWrapper.className = 'message-bot';
        messageWrapper.appendChild(avatar);
        messageWrapper.appendChild(messageContent);
        
        messageDiv.appendChild(messageWrapper);
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        
        return loadingId;
    }
    
    hideChatLoading(loadingId) {
        const loadingElement = document.getElementById(loadingId);
        if (loadingElement) {
            loadingElement.remove();
        }
    }
    
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorToast.classList.add('show');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, 5000);
    }
    
    hideError() {
        this.errorToast.classList.remove('show');
    }
    
    updateStats(sources, responseTime) {
        this.statistics.totalQuestions++;
        this.statistics.totalSources += sources;
        this.statistics.totalResponseTime += responseTime;
        
        this.updateStatisticsDisplay();
        this.saveStatistics();
    }
    
    updateStatisticsDisplay() {
        if (this.totalQuestionsElement) {
            this.totalQuestionsElement.textContent = this.statistics.totalQuestions;
        }
        if (this.totalSourcesElement) {
            this.totalSourcesElement.textContent = this.statistics.totalSources;
        }
        if (this.avgResponseTimeElement) {
            const avgTime = this.statistics.totalQuestions > 0 
                ? Math.round(this.statistics.totalResponseTime / this.statistics.totalQuestions / 100) / 10
                : 0;
            this.avgResponseTimeElement.textContent = `${avgTime}s`;
        }
    }
    
    async loadBackendStats() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/stats`);
            if (response.ok) {
                const stats = await response.json();
                if (this.docCountElement && stats.total_documents) {
                    this.docCountElement.textContent = `${stats.total_documents} Documentos`;
                }
            }
        } catch (error) {
            console.error('Error loading backend stats:', error);
        }
    }
    
    saveChatToHistory(question, answer) {
        const chatEntry = {
            id: Date.now(),
            question: question.substring(0, 50) + (question.length > 50 ? '...' : ''),
            fullQuestion: question,
            answer: answer,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('es-ES')
        };
        
        this.chatHistory.unshift(chatEntry);
        
        // Keep only last 10 chats
        if (this.chatHistory.length > 10) {
            this.chatHistory = this.chatHistory.slice(0, 10);
        }
        
        this.updateChatHistoryDisplay();
        this.saveChatHistoryToStorage();
    }
    
    updateChatHistoryDisplay() {
        if (!this.chatHistoryElement) return;
        
        if (this.chatHistory.length === 0) {
            this.chatHistoryElement.innerHTML = `
                <div class="empty-history">
                    <i class="fas fa-comments"></i>
                    <p>No hay conversaciones anteriores</p>
                </div>
            `;
            return;
        }
        
        this.chatHistoryElement.innerHTML = this.chatHistory.map(chat => `
            <div class="history-item" onclick="chatbot.loadChatFromHistory('${chat.id}')">
                <div class="history-question">${chat.question}</div>
                <div class="history-date">${chat.date}</div>
            </div>
        `).join('');
    }
    
    loadChatFromHistory(chatId) {
        const chat = this.chatHistory.find(c => c.id.toString() === chatId.toString());
        if (chat) {
            this.chatInput.value = chat.fullQuestion;
            this.handleInputChange();
            this.autoResizeTextarea();
        }
    }
    
    loadChatHistory() {
        const saved = localStorage.getItem('insurance_chat_history');
        if (saved) {
            try {
                this.chatHistory = JSON.parse(saved);
                this.updateChatHistoryDisplay();
            } catch (error) {
                console.error('Error loading chat history:', error);
                this.chatHistory = [];
            }
        }
    }
    
    saveChatHistoryToStorage() {
        try {
            localStorage.setItem('insurance_chat_history', JSON.stringify(this.chatHistory));
        } catch (error) {
            console.error('Error saving chat history:', error);
        }
    }
    
    updateStatistics() {
        const saved = localStorage.getItem('insurance_chat_stats');
        if (saved) {
            try {
                this.statistics = { ...this.statistics, ...JSON.parse(saved) };
                this.updateStatisticsDisplay();
            } catch (error) {
                console.error('Error loading statistics:', error);
            }
        }
    }
    
    saveStatistics() {
        try {
            localStorage.setItem('insurance_chat_stats', JSON.stringify(this.statistics));
        } catch (error) {
            console.error('Error saving statistics:', error);
        }
    }
}

// Example question function
function sendExampleQuestion(question) {
    const chatbot = window.chatbot;
    if (chatbot) {
        chatbot.chatInput.value = question;
        chatbot.handleInputChange();
        chatbot.autoResizeTextarea();
        chatbot.sendMessage();
    }
}

// Hide error function
function hideError() {
    const chatbot = window.chatbot;
    if (chatbot) {
        chatbot.hideError();
    }
}

// Add CSS for history items
const historyStyles = `
    .history-item {
        padding: 0.75rem;
        background: var(--background-light);
        border-radius: 8px;
        margin-bottom: 0.5rem;
        cursor: pointer;
        border: 1px solid var(--border-color);
        transition: var(--transition-normal);
        transform: perspective(1000px) rotateX(2deg);
    }
    
    .history-item:hover {
        background: var(--primary-color);
        transform: perspective(1000px) rotateX(0deg) translateY(-2px);
        box-shadow: var(--shadow-md);
    }
    
    .history-item:hover .history-question,
    .history-item:hover .history-date {
        color: white;
    }
    
    .history-question {
        font-size: 0.875rem;
        color: var(--text-primary);
        font-weight: 500;
        margin-bottom: 0.25rem;
        line-height: 1.4;
    }
    
    .history-date {
        font-size: 0.75rem;
        color: var(--text-muted);
    }
`;

// Inject history styles
const styleSheet = document.createElement('style');
styleSheet.textContent = historyStyles;
document.head.appendChild(styleSheet);

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new InsuranceChatbot();
});

// Add some utility animations
const animationStyles = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
    
    .fade-out {
        animation: fadeOut 0.3s ease-out forwards;
    }
    
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
    }
    
    .pulse {
        animation: pulse 2s infinite;
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
    
    .shake {
        animation: shake 0.5s ease-in-out;
    }
`;

const animationSheet = document.createElement('style');
animationSheet.textContent = animationStyles;
document.head.appendChild(animationSheet);