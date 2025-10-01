// AnyoneAI Insurance Chatbot JavaScript

class InsuranceChatbot {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000';
        this.chatHistory = [];
        this.statistics = {
            totalQuestions: 0,
            totalSources: 0,
            totalResponseTime: 0,
            totalWebSources: 0,
            hybridSearches: 0
        };
        this.isHybridMode = true; // Default to hybrid mode
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadChatHistory();
        this.updateStatistics();
        this.checkServerCapabilities();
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
                localSources: response.local_sources || 0,
                webSources: response.web_sources || 0,
                searchStrategy: response.search_strategy || 'local_only',
                chatbotType: response.chatbot_type || 'standard',
                responseTime: Math.round(responseTime / 1000 * 10) / 10
            });
            
            // Update statistics
            this.updateStats(response.sources_used, responseTime, response.web_sources || 0, response.used_web_search || false);
            
            // Save to history
            this.saveChatToHistory(message, response.answer);
            
        } catch (error) {
            this.hideChatLoading(loadingMessageId);
            console.error('Chat error details:', error);
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
            this.showError(`Error al comunicarse con el servidor: ${error.message}`);
        }
    }
    
    async sendToBackend(message, forceWebSearch = false) {
        try {
            console.log('Sending request to:', `${this.apiBaseUrl}/api/v1/chat`);
            console.log('Request payload:', { message, force_web_search: forceWebSearch });
            
            const response = await fetch(`${this.apiBaseUrl}/api/v1/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                },
                body: JSON.stringify({
                    message: message,
                    force_web_search: forceWebSearch
                })
            });
            
            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Error response text:', errorText);
                throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
            }
            
            const responseData = await response.json();
            console.log('Response data:', responseData);
            return responseData;
        } catch (error) {
            console.error('sendToBackend error:', error);
            throw error;
        }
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
            if (metadata.sources || metadata.responseTime || metadata.searchStrategy) {
                const metaDiv = document.createElement('div');
                metaDiv.className = 'message-meta';
                
                if (metadata.sources) {
                    const sourcesContainer = document.createElement('span');
                    sourcesContainer.className = 'sources-info';
                    
                    if (metadata.searchStrategy === 'hybrid' && metadata.webSources > 0) {
                        sourcesContainer.innerHTML = `
                            <i class="fas fa-database"></i> ${metadata.localSources} local + 
                            <i class="fas fa-globe"></i> ${metadata.webSources} web
                        `;
                        sourcesContainer.className += ' hybrid-sources';
                    } else {
                        sourcesContainer.innerHTML = `<i class="fas fa-file-alt"></i> ${metadata.sources} fuentes`;
                    }
                    
                    metaDiv.appendChild(sourcesContainer);
                }
                
                if (metadata.chatbotType) {
                    const typeSpan = document.createElement('span');
                    typeSpan.className = 'chatbot-type';
                    typeSpan.innerHTML = metadata.chatbotType === 'hybrid' ? 
                        '<i class="fas fa-magic"></i> Híbrido' : 
                        '<i class="fas fa-database"></i> Estándar';
                    metaDiv.appendChild(typeSpan);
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
    
    updateStats(sources, responseTime, webSources = 0, usedWebSearch = false) {
        this.statistics.totalQuestions++;
        this.statistics.totalSources += sources;
        this.statistics.totalResponseTime += responseTime;
        this.statistics.totalWebSources += webSources;
        if (usedWebSearch) {
            this.statistics.hybridSearches++;
        }
        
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
            const response = await fetch(`${this.apiBaseUrl}/api/v1/stats`);
            if (response.ok) {
                const stats = await response.json();
                if (this.docCountElement && stats.stats) {
                    this.docCountElement.textContent = `${stats.stats.total_documents || 692} Documentos`;
                }
            }
        } catch (error) {
            console.warn('Could not load backend stats:', error);
        }
    }
    
    async checkServerCapabilities() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/v1/health`);
            if (response.ok) {
                const health = await response.json();
                this.isHybridMode = health.hybrid_chatbot_ready || false;
                
                // Update UI to show hybrid capabilities
                if (this.isHybridMode) {
                    this.showHybridModeIndicator();
                }
                
                console.log(`Chatbot mode: ${health.chatbot_type || 'unknown'}`);
            }
        } catch (error) {
            console.warn('Could not check server capabilities:', error);
            this.isHybridMode = false;
        }
    }
    
    showHybridModeIndicator() {
        // Add hybrid mode indicator to the header
        const headerStats = document.querySelector('.header-stats');
        if (headerStats && !document.querySelector('.hybrid-indicator')) {
            const hybridDiv = document.createElement('div');
            hybridDiv.className = 'stat-item hybrid-indicator';
            hybridDiv.innerHTML = '<i class="fas fa-magic"></i><span>Búsqueda Híbrida</span>';
            headerStats.appendChild(hybridDiv);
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

// Document Upload Functionality
function openTextUploadModal() {
    document.getElementById('textUploadModal').classList.add('active');
}

function closeTextUploadModal() {
    document.getElementById('textUploadModal').classList.remove('active');
    // Clear form
    document.getElementById('docTitle').value = '';
    document.getElementById('docType').value = 'policy_article';
    document.getElementById('docText').value = '';
}

function showUploadProgress(title = 'Subiendo documento...') {
    const modal = document.getElementById('uploadProgressModal');
    const titleElement = document.getElementById('uploadProgressTitle');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('uploadProgressText');
    
    titleElement.textContent = title;
    progressFill.style.width = '0%';
    progressText.textContent = 'Preparando...';
    modal.classList.add('active');
    
    // Simulate progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress > 90) progress = 90;
        
        progressFill.style.width = progress + '%';
        
        if (progress < 30) {
            progressText.textContent = 'Preparando archivo...';
        } else if (progress < 60) {
            progressText.textContent = 'Procesando contenido...';
        } else if (progress < 90) {
            progressText.textContent = 'Generando embeddings...';
        }
    }, 200);
    
    return { progressInterval, progressFill, progressText, modal };
}

function hideUploadProgress(progressControls) {
    if (progressControls.progressInterval) {
        clearInterval(progressControls.progressInterval);
    }
    progressControls.progressFill.style.width = '100%';
    progressControls.progressText.textContent = 'Completado!';
    
    setTimeout(() => {
        progressControls.modal.classList.remove('active');
    }, 500);
}

function showSuccess(message) {
    const toast = document.getElementById('successToast');
    const messageElement = document.getElementById('successMessage');
    
    messageElement.textContent = message;
    toast.classList.add('show');
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideSuccess();
    }, 5000);
}

function hideSuccess() {
    document.getElementById('successToast').classList.remove('show');
}

async function submitTextDocument() {
    const title = document.getElementById('docTitle').value.trim();
    const type = document.getElementById('docType').value;
    const text = document.getElementById('docText').value.trim();
    
    if (!title || !text) {
        showError('Por favor complete todos los campos requeridos');
        return;
    }
    
    const progressControls = showUploadProgress('Agregando documento...');
    closeTextUploadModal();
    
    try {
        const response = await fetch(`${chatbot.apiBaseUrl}/api/v1/documents/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                title: title,
                metadata: {
                    document_type: type,
                    source: 'manual_input'
                }
            })
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            hideUploadProgress(progressControls);
            showSuccess(`Documento "${title}" agregado exitosamente. Documentos agregados: ${result.documents_added}`);
            
            // Update document count (would need to fetch new total)
            await chatbot.loadBackendStats();
            
            // Update statistics
            await chatbot.checkServerCapabilities();
        } else {
            hideUploadProgress(progressControls);
            showError(result.error || 'Error al agregar documento');
        }
    } catch (error) {
        hideUploadProgress(progressControls);
        showError('Error de conexión al agregar documento');
        console.error('Upload error:', error);
    }
}

async function handleFileUpload(file) {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
        showError('Por favor seleccione un archivo PDF válido');
        return;
    }
    
    const progressControls = showUploadProgress('Subiendo PDF...');
    
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch(`${chatbot.apiBaseUrl}/api/v1/documents/`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            hideUploadProgress(progressControls);
            showSuccess(`PDF "${file.name}" procesado exitosamente. ${result.documents_added} artículos agregados.`);
            
            // Update document count by reloading stats
            await chatbot.loadBackendStats();
            
            // Update statistics
            await chatbot.checkServerCapabilities();
        } else {
            hideUploadProgress(progressControls);
            showError(result.error || 'Error al procesar PDF');
        }
    } catch (error) {
        hideUploadProgress(progressControls);
        showError('Error de conexión al subir archivo');
        console.error('File upload error:', error);
    }
}

// Setup file input listener
document.addEventListener('DOMContentLoaded', function() {
    const pdfFileInput = document.getElementById('pdfFileInput');
    if (pdfFileInput) {
        pdfFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                handleFileUpload(file);
                // Clear the input so the same file can be selected again
                e.target.value = '';
            }
        });
    }
    
    // Close modals when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-overlay')) {
            closeTextUploadModal();
            closeDocumentManagerModal();
        }
    });
});

// Document Management Functions
class DocumentManager {
    constructor(apiBaseUrl) {
        this.apiBaseUrl = apiBaseUrl;
        this.currentDocuments = [];
        this.currentPage = 1;
        this.perPage = 20;
        this.totalPages = 1;
        this.filters = {
            source: '',
            document_type: '',
            file_name: ''
        };
    }

    async loadDocuments(page = 1) {
        try {
            showLoadingInModal('documentManagerContent', 'Cargando documentos...');
            
            const params = new URLSearchParams({
                limit: this.perPage,
                offset: (page - 1) * this.perPage
            });
            
            // Add filters if set
            Object.keys(this.filters).forEach(key => {
                if (this.filters[key]) {
                    params.append(key, this.filters[key]);
                }
            });

            const response = await fetch(`${this.apiBaseUrl}/api/v1/documents/?${params}`);
            const data = await response.json();

            if (data.status === 'success') {
                this.currentDocuments = data.documents;
                this.currentPage = page;
                // Since the new API doesn't provide pagination info, calculate it
                const totalReturned = data.total_returned;
                const hasMore = totalReturned === this.perPage; // Assume more if we got a full page
                
                this.renderDocumentList();
                this.renderSimplePagination(page, hasMore, totalReturned);
            } else {
                throw new Error(data.error || 'Failed to load documents');
            }
        } catch (error) {
            console.error('Error loading documents:', error);
            document.getElementById('documentManagerContent').innerHTML = 
                `<div class="error-message">Error cargando documentos: ${error.message}</div>`;
        }
    }

    renderDocumentList() {
        const container = document.getElementById('documentManagerContent');
        
        if (this.currentDocuments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt"></i>
                    <h3>No se encontraron documentos</h3>
                    <p>No hay documentos que coincidan con los filtros aplicados.</p>
                </div>
            `;
            return;
        }

        const documentsHtml = this.currentDocuments.map(doc => `
            <div class="document-item" data-id="${doc.id}">
                <div class="document-header">
                    <div class="document-info">
                        <h4 class="document-title">
                            ${doc.metadata.title || doc.metadata.article_title || doc.metadata.file_name || 'Sin título'}
                        </h4>
                        <div class="document-meta">
                            <span class="meta-badge meta-source">${doc.metadata.source || 'unknown'}</span>
                            <span class="meta-badge meta-type">${doc.metadata.document_type || 'general'}</span>
                            <span class="meta-info">${doc.length} caracteres</span>
                            ${doc.metadata.created_date ? `<span class="meta-info">${new Date(doc.metadata.created_date).toLocaleDateString()}</span>` : ''}
                        </div>
                    </div>
                    <div class="document-actions">
                        <button class="btn-icon" onclick="viewDocument('${doc.id}')" title="Ver documento">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-icon" onclick="editDocument('${doc.id}')" title="Editar documento">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-danger" onclick="deleteDocument('${doc.id}')" title="Eliminar documento">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="document-preview">
                    ${doc.preview}
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="document-list">
                ${documentsHtml}
            </div>
        `;
    }

    renderPagination(pagination) {
        const paginationContainer = document.getElementById('documentPagination');
        
        if (pagination.total_pages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHtml = `
            <div class="pagination">
                <button class="pagination-btn" ${!pagination.has_prev ? 'disabled' : ''} 
                        onclick="documentManager.loadDocuments(${pagination.page - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
        `;

        // Page numbers
        const startPage = Math.max(1, pagination.page - 2);
        const endPage = Math.min(pagination.total_pages, pagination.page + 2);

        for (let i = startPage; i <= endPage; i++) {
            paginationHtml += `
                <button class="pagination-btn ${i === pagination.page ? 'active' : ''}" 
                        onclick="documentManager.loadDocuments(${i})">
                    ${i}
                </button>
            `;
        }

        paginationHtml += `
                <button class="pagination-btn" ${!pagination.has_next ? 'disabled' : ''} 
                        onclick="documentManager.loadDocuments(${pagination.page + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
            <div class="pagination-info">
                Página ${pagination.page} de ${pagination.total_pages} 
                (${pagination.total_documents} documentos)
            </div>
        `;

        paginationContainer.innerHTML = paginationHtml;
    }

    renderSimplePagination(currentPage, hasMore, totalReturned) {
        const paginationContainer = document.getElementById('documentPagination');
        
        let paginationHtml = `
            <div class="pagination">
                <button class="pagination-btn" ${currentPage <= 1 ? 'disabled' : ''} 
                        onclick="documentManager.loadDocuments(${currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
                
                <span class="pagination-info">Página ${currentPage}</span>
                
                <button class="pagination-btn" ${!hasMore ? 'disabled' : ''} 
                        onclick="documentManager.loadDocuments(${currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
            <div class="pagination-info">
                Mostrando ${totalReturned} documentos
            </div>
        `;

        paginationContainer.innerHTML = paginationHtml;
    }

    applyFilters() {
        this.filters.source = document.getElementById('filterSource').value;
        this.filters.document_type = document.getElementById('filterDocumentType').value;
        this.filters.file_name = document.getElementById('filterFileName').value;
        
        this.loadDocuments(1); // Reset to first page when filtering
    }

    clearFilters() {
        this.filters = { source: '', document_type: '', file_name: '' };
        document.getElementById('filterSource').value = '';
        document.getElementById('filterDocumentType').value = '';
        document.getElementById('filterFileName').value = '';
        
        this.loadDocuments(1);
    }

    async deleteMultiple(documentIds) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/api/v1/documents/`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    document_ids: documentIds
                })
            });

            const data = await response.json();
            
            if (data.status === 'success') {
                showSuccessToast(`${data.deleted_count} documentos eliminados exitosamente`);
                this.loadDocuments(this.currentPage); // Reload current page
                
                // Update document count in header
                if (window.chatbot) {
                    window.chatbot.loadBackendStats();
                }
            } else {
                throw new Error(data.error || 'Error eliminando documentos');
            }
        } catch (error) {
            console.error('Error deleting documents:', error);
            showErrorToast(`Error eliminando documentos: ${error.message}`);
        }
    }
}

// Initialize document manager
let documentManager;

// Document Management Modal Functions
function openDocumentManager() {
    if (!documentManager) {
        documentManager = new DocumentManager('http://localhost:5000');
    }
    
    document.getElementById('documentManagerModal').style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Load documents
    documentManager.loadDocuments();
}

function closeDocumentManagerModal() {
    document.getElementById('documentManagerModal').style.display = 'none';
    document.body.style.overflow = 'auto';
}

async function viewDocument(documentId) {
    try {
        const response = await fetch(`http://localhost:5000/get_document/${documentId}`);
        const data = await response.json();
        
        if (data.status === 'success') {
            const doc = data.document;
            
            const modal = document.getElementById('documentViewModal');
            document.getElementById('viewDocumentTitle').textContent = 
                doc.metadata.title || doc.metadata.article_title || doc.metadata.file_name || 'Sin título';
            document.getElementById('viewDocumentContent').textContent = doc.content;
            document.getElementById('viewDocumentMeta').innerHTML = `
                <div class="meta-row"><strong>ID:</strong> ${doc.id}</div>
                <div class="meta-row"><strong>Fuente:</strong> ${doc.metadata.source || 'N/A'}</div>
                <div class="meta-row"><strong>Tipo:</strong> ${doc.metadata.document_type || 'N/A'}</div>
                <div class="meta-row"><strong>Tamaño:</strong> ${doc.length} caracteres</div>
                ${doc.metadata.created_date ? `<div class="meta-row"><strong>Creado:</strong> ${new Date(doc.metadata.created_date).toLocaleString()}</div>` : ''}
            `;
            
            modal.style.display = 'block';
        } else {
            throw new Error(data.error || 'Error cargando documento');
        }
    } catch (error) {
        console.error('Error viewing document:', error);
        showErrorToast(`Error cargando documento: ${error.message}`);
    }
}

function closeDocumentViewModal() {
    document.getElementById('documentViewModal').style.display = 'none';
}

async function deleteDocument(documentId) {
    if (!confirm('¿Estás seguro de que quieres eliminar este documento? Esta acción no se puede deshacer.')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:5000/delete_document/${documentId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            showSuccessToast('Documento eliminado exitosamente');
            documentManager.loadDocuments(documentManager.currentPage);
            
            // Update document count in header
            if (window.chatbot) {
                window.chatbot.loadBackendStats();
            }
        } else {
            throw new Error(data.error || 'Error eliminando documento');
        }
    } catch (error) {
        console.error('Error deleting document:', error);
        showErrorToast(`Error eliminando documento: ${error.message}`);
    }
}

async function editDocument(documentId) {
    // This would open an edit modal - for now, just show a message
    showErrorToast('Función de edición en desarrollo');
}

function showLoadingInModal(containerId, message = 'Cargando...') {
    document.getElementById(containerId).innerHTML = `
        <div class="loading-state">
            <div class="spinner"></div>
            <p>${message}</p>
        </div>
    `;
}

// Add success toast function if not exists
function showSuccessToast(message) {
    const successToast = document.getElementById('successToast');
    const successMessage = document.getElementById('successMessage');
    
    if (successToast && successMessage) {
        successMessage.textContent = message;
        successToast.style.display = 'block';
        
        setTimeout(() => {
            successToast.style.display = 'none';
        }, 5000);
    }
}

function hideSuccess() {
    document.getElementById('successToast').style.display = 'none';
}

// Clear Chat History Function
function clearChatHistory() {
    // Show confirmation dialog
    if (confirm('¿Estás seguro de que quieres limpiar el historial de chat? Esta acción no se puede deshacer.')) {
        // Clear chat messages
        const messagesContainer = document.getElementById('chatMessages');
        if (messagesContainer) {
            messagesContainer.innerHTML = `
                <div class="welcome-message">
                    <div class="welcome-icon">
                        <i class="fas fa-robot"></i>
                    </div>
                    <h2>¡Hola! Soy tu asistente de seguros</h2>
                    <p>Puedo ayudarte con información sobre pólizas, coberturas, y responder preguntas específicas sobre seguros.</p>
                    <div class="example-questions">
                        <h3>Preguntas de ejemplo:</h3>
                        <div class="example-chips">
                            <span class="example-chip" onclick="sendExampleQuestion('¿Qué coberturas tiene la póliza POL320190074?')">
                                Coberturas de póliza
                            </span>
                            <span class="example-chip" onclick="sendExampleQuestion('¿Hay cobertura para COVID-19?')">
                                Cobertura COVID-19
                            </span>
                            <span class="example-chip" onclick="sendExampleQuestion('¿Cuáles son los requisitos para hacer un reclamo?')">
                                Requisitos de reclamo
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }
        
        // Reset chatbot data
        if (window.chatbot) {
            chatbot.chatHistory = [];
            chatbot.statistics = {
                totalQuestions: 0,
                totalSources: 0,
                totalResponseTime: 0,
                totalWebSources: 0,
                hybridSearches: 0
            };
            // Update the displays
            chatbot.updateChatHistoryDisplay();
            chatbot.updateStatisticsDisplay();
            chatbot.saveStatistics();
        }
        
        // Clear stored data in localStorage
        if (typeof(Storage) !== "undefined") {
            localStorage.removeItem('insurance_chat_history');
            localStorage.removeItem('insurance_chat_stats');
        }
        
        // Show success message in console
        console.log('Historial limpiado exitosamente. Nueva sesión iniciada.');
    }
}

// Placeholder function for search modal (to be implemented)
function openSearchModal() {
    // For now, just open the document manager with a search focus
    openDocumentManager();
    // Future: implement dedicated search modal
    console.log('Advanced search modal - to be implemented');
}