/* ============================================================
   BUONA VISIONE — Chatbot Gemini
   Archivo: js/chat.js
   ============================================================

   INSTRUCCIONES:
   - Reemplaza el valor de `apiKey` con tu clave real de Google Gemini AI.
   - El endpoint apunta a gemini-2.5-flash; puedes cambiarlo si usas otro modelo.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---- Elementos del DOM ---- */
    const chatToggle   = document.getElementById('chat-toggle');
    const chatWindow   = document.getElementById('chat-window');
    const closeChat    = document.getElementById('close-chat');
    const chatInput    = document.getElementById('chat-input');
    const sendBtn      = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    /* ---- Abrir / Cerrar ventana de chat ---- */
    chatToggle.addEventListener('click', () => {
        chatWindow.classList.toggle('hidden');
    });

    closeChat.addEventListener('click', () => {
        chatWindow.classList.add('hidden');
    });

    /* ---- Añadir mensaje a la UI ---- */
    function appendMessage(text, isUser) {
        const msgDiv = document.createElement('div');

        if (isUser) {
            msgDiv.className = 'bg-bv-dark text-white p-3 rounded-xl rounded-tr-none shadow-sm self-end max-w-[85%]';
        } else {
            msgDiv.className = 'bg-white p-3 rounded-xl rounded-tl-none shadow-sm text-gray-600 self-start max-w-[85%] border border-gray-100';
        }

        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    /* ---- Indicador "Escribiendo..." ---- */
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.id        = 'typing-indicator';
        typingDiv.className = 'bg-white p-3 rounded-xl rounded-tl-none shadow-sm self-start flex items-center typing-indicator border border-gray-100';
        typingDiv.innerHTML = '<span></span><span></span><span></span>';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeTypingIndicator() {
        const typingDiv = document.getElementById('typing-indicator');
        if (typingDiv) typingDiv.remove();
    }

    /* ============================================================
       CONFIGURACIÓN API GEMINI
       ============================================================ */
    const apiKey  = '';   // ← Coloca aquí tu API Key de Google AI Studio
    const model   = 'gemini-2.5-flash-preview-09-2025';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const systemPrompt = `Eres un asistente virtual amable y experto en ventas para la óptica "BUONA VISIONE" en Colombia.
Tus funciones:
- Informar que la Consulta de Optometría está disponible y que pueden agendarla al WhatsApp 313 486 2815.
- Hablar sobre nuestras Monturas (Acetato, Metálicas, Sobrepuestas, TR90) que van desde los $70.000 COP.
- Hablar sobre lentes (CR39 desde 120.000 COP, Policarbonato desde 160.000 COP, Transitions desde 500.000 COP).
- Estamos ubicados en Carrera 9 # 18 - 60, C.C. Galería Real, Local 33.
Reglas: Sé breve (máximo 2-3 oraciones breves). Responde en español de forma persuasiva.`;

    /* ---- Fetch con reintentos exponenciales ---- */
    async function fetchWithRetry(url, options, retries = 5) {
        const delays = [1000, 2000, 4000, 8000, 16000];

        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(url, options);
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                return await response.json();
            } catch (error) {
                if (i === retries - 1) throw error;
                await new Promise(res => setTimeout(res, delays[i]));
            }
        }
    }

    /* ---- Llamada a la API Gemini ---- */
    async function askGemini(userText) {
        const payload = {
            contents: [{ parts: [{ text: userText }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] }
        };

        try {
            const data = await fetchWithRetry(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            return data.candidates?.[0]?.content?.parts?.[0]?.text
                || 'Lo siento, tuve un problema procesando tu mensaje. Intenta contactarnos al 313 486 2815.';

        } catch (error) {
            return 'En este momento mis servidores están descansando. Por favor, escríbenos a nuestro WhatsApp 313 486 2815.';
        }
    }

    /* ---- Manejar envío de mensaje ---- */
    async function handleSend() {
        const text = chatInput.value.trim();
        if (!text) return;

        appendMessage(text, true);
        chatInput.value    = '';
        chatInput.disabled = true;

        showTypingIndicator();
        const botReply = await askGemini(text);
        removeTypingIndicator();
        appendMessage(botReply, false);

        chatInput.disabled = false;
        chatInput.focus();
    }

    /* ---- Eventos de envío ---- */
    sendBtn.addEventListener('click', handleSend);

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
});
